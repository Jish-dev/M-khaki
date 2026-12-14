import mongoose from "mongoose";

import Subject from "../models/Subject.js";
import Topic from "../models/Topic.js";
import Source from "../models/Source.js";

// ========================================
// SERVICE ERROR
// ========================================

export class DataManagementError extends Error {
    constructor(
        message: string,
        public readonly statusCode: number
    ) {
        super(message);
        this.name = "DataManagementError";
    }
}

// ========================================
// COLLECTION ALLOWLIST
// ========================================

const COLLECTIONS = [
    { name: "subjects", label: "Subjects" },
    { name: "topics", label: "Topics & Lessons" },
    { name: "sources", label: "Source Library" },
    { name: "studyplans", label: "Study Plans" },
    { name: "learningprogresses", label: "Learning Progress" },
    {
        name: "studentlearningpreferences",
        label: "Student Learning Preferences",
    },
    { name: "users", label: "User Accounts" },
    { name: "platformsettings", label: "Platform Settings" },
    { name: "missionsettings", label: "Mission Settings" },
    { name: "learningsettings", label: "Learning Settings" },
    { name: "mithrasettings", label: "Mithra AI Settings" },
    { name: "securitysettings", label: "Security Settings" },
    {name: "auditlogs", label: "Activity & Audit Logs"},
];

// ========================================
// EXPORT LIMITS
// ========================================

const MAX_EXPORT_DOCUMENTS = 10000;
const MAX_EXPORT_BYTES = 20 * 1024 * 1024;

// ========================================
// DATABASE CONNECTION
// ========================================

function getDatabase() {
    const database = mongoose.connection.db;

    if (
        mongoose.connection.readyState !== 1 ||
        !database
    ) {
        throw new DataManagementError(
            "Database connection is unavailable.",
            503
        );
    }

    return database;
}

// ========================================
// SAFE NUMBER
// ========================================

function safeNumber(value: unknown): number | null {
    return typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0
        ? value
        : null;
}

// ========================================
// DATABASE OVERVIEW
// ========================================

export async function getDatabaseOverview() {
    const database = getDatabase();

    let dataSize: number | null = null;
    let storageSize: number | null = null;
    let indexSize: number | null = null;
    let totalCollections: number | null = null;
    let totalDocuments: number | null = null;

    try {
        const stats = await database.command({
            dbStats: 1,
            scale: 1,
        });

        dataSize = safeNumber(stats.dataSize);
        storageSize = safeNumber(stats.storageSize);
        indexSize = safeNumber(stats.indexSize);
        totalCollections = safeNumber(stats.collections);
        totalDocuments = safeNumber(stats.objects);
    } catch {
        // Some Atlas configurations restrict statistics.
        // Unavailable values remain null.
    }

    return {
        databaseName: database.databaseName,
        connectionStatus: "connected",
        dataSize,
        storageSize,
        indexSize,
        totalCollections,
        totalDocuments,
        checkedAt: new Date().toISOString(),
    };
}

// ========================================
// COLLECTION STATISTICS
// ========================================

export async function getCollectionStatistics() {
    const database = getDatabase();

    const existingCollections =
        await database
            .listCollections({}, { nameOnly: true })
            .toArray();

    const existingNames = new Set(
        existingCollections.map((item) => item.name)
    );

    const registeredCollections = COLLECTIONS.map(
        (item) => {
            const model = Object.values(mongoose.models)
                .find(
                    (entry) =>
                        entry.collection.name === item.name
                );

            return {
                ...item,
                name: model?.collection.name ?? item.name,
            };
        }
    );

    const results = await Promise.all(
        registeredCollections.map(async (item) => {
            if (!existingNames.has(item.name)) {
                return {
                    ...item,
                    exists: false,
                    documentCount: 0,
                    dataSize: null,
                    storageSize: null,
                    indexSize: null,
                };
            }

            let documentCount: number | null = null;
            let dataSize: number | null = null;
            let storageSize: number | null = null;
            let indexSize: number | null = null;

            try {
                documentCount = await database
                    .collection(item.name)
                    .estimatedDocumentCount({
                        maxTimeMS: 10000,
                    });
            } catch {
                // Count unavailable.
            }

            try {
                const stats = await database.command({
                    collStats: item.name,
                    scale: 1,
                });

                dataSize = safeNumber(stats.size);
                storageSize = safeNumber(stats.storageSize);
                indexSize = safeNumber(stats.totalIndexSize);
            } catch {
                // Storage statistics unavailable.
            }

            return {
                ...item,
                exists: true,
                documentCount,
                dataSize,
                storageSize,
                indexSize,
            };
        })
    );

    return results;
}

// ========================================
// BOUNDED EXPORT READER
// ========================================

async function readExportCollection(
    collectionName: string,
    projection: Record<string, 0 | 1>,
    budget: {
        bytes: number;
        documents: number;
    }
) {
    const database = getDatabase();

    const cursor = database
        .collection(collectionName)
        .find({}, { projection })
        .sort({ _id: 1 })
        .limit(MAX_EXPORT_DOCUMENTS + 1)
        .maxTimeMS(30000);

    const documents: Record<string, unknown>[] = [];

    try {
        for await (const document of cursor) {
            const serialized = JSON.stringify(document);

            budget.bytes += Buffer.byteLength(
                serialized,
                "utf8"
            );

            budget.documents += 1;

            if (
                budget.documents > MAX_EXPORT_DOCUMENTS ||
                budget.bytes > MAX_EXPORT_BYTES
            ) {
                throw new DataManagementError(
                    "Export exceeds the supported size limit.",
                    413
                );
            }

            documents.push(document);
        }

        return documents;
    } finally {
        await cursor.close();
    }
}

// ========================================
// CONTENT EXPORT
// ========================================

export async function exportContent() {
    const budget = {
        bytes: 0,
        documents: 0,
    };

    const subjects = await readExportCollection(
        Subject.collection.name,
        {
            _id: 1,
            name: 1,
            nameMl: 1,
            slug: 1,
            description: 1,
            icon: 1,
            color: 1,
            priority: 1,
            order: 1,
            isActive: 1,
            createdAt: 1,
            updatedAt: 1,
        },
        budget
    );

    const topics = await readExportCollection(
        Topic.collection.name,
        {
            _id: 1,
            subject: 1,
            title: 1,
            titleMl: 1,
            slug: 1,
            description: 1,
            content: 1,
            shortNotes: 1,
            keyPoints: 1,
            importantFacts: 1,
            difficulty: 1,
            estimatedMinutes: 1,
            examTypes: 1,
            sourceType: 1,
            "sources.title": 1,
            "sources.url": 1,
            "sources.page": 1,
            verificationStatus: 1,
            status: 1,
            order: 1,
            createdAt: 1,
            updatedAt: 1,
        },
        budget
    );

    const sources = await readExportCollection(
        Source.collection.name,
        {
            _id: 1,
            title: 1,
            titleMl: 1,
            sourceType: 1,
            language: 1,
            subject: 1,
            author: 1,
            publisher: 1,
            edition: 1,
            publicationYear: 1,
            url: 1,
            pageFrom: 1,
            pageTo: 1,
            description: 1,
            excerpt: 1,
            tags: 1,
            verificationStatus: 1,
            verifiedAt: 1,
            status: 1,
            createdAt: 1,
            updatedAt: 1,
        },
        budget
    );

    return {
        metadata: {
            application: "MISSION KHAKI",
            exportType: "content",
            formatVersion: 1,
            exportedAt: new Date().toISOString(),

            counts: {
                subjects: subjects.length,
                topics: topics.length,
                sources: sources.length,
            },
        },

        data: {
            subjects,
            topics,
            sources,
        },
    };
}

// ========================================
// CONFIGURATION EXPORT
// ========================================

export async function exportConfiguration() {
    const budget = {
        bytes: 0,
        documents: 0,
    };

    const platform = await readExportCollection(
        "platformsettings",
        {
            _id: 0,
            key: 1,
            "branding.applicationName": 1,
            "branding.tagline": 1,
            "branding.taglineMl": 1,
            "branding.description": 1,
            "branding.establishedYear": 1,
            "regional.interfaceLanguage": 1,
            "regional.learningLanguage": 1,
            "regional.timezone": 1,
            "regional.dateFormat": 1,
            version: 1,
            updatedAt: 1,
        },
        budget
    );

    const mission = await readExportCollection(
        "missionsettings",
        {
            _id: 0,
            key: 1,
            "general.missionName": 1,
            "general.startDate": 1,
            "general.totalDays": 1,
            "study.dailyMinutes": 1,
            "exam.targetYear": 1,
            "exam.examTypes": 1,
            "regional.language": 1,
            "regional.timezone": 1,
            "phases.id": 1,
            "phases.name": 1,
            "phases.nameMl": 1,
            "phases.startDay": 1,
            "phases.endDay": 1,
            version: 1,
            updatedAt: 1,
        },
        budget
    );

    const learning = await readExportCollection(
        "learningsettings",
        {
            _id: 0,
            key: 1,
            "completion.mode": 1,
            "completion.minimumReadingPercentage": 1,
            "completion.minimumReadingSeconds": 1,
            "completion.assessmentRequired": 1,
            "completion.allowReopenCompletedLessons": 1,
            "reading.autoSaveEnabled": 1,
            "reading.autoSaveIntervalSeconds": 1,
            "reading.resumeLearningEnabled": 1,
            "reading.readingTimeTrackingEnabled": 1,
            "reading.idleTimeoutSeconds": 1,
            "revision.enabled": 1,
            "revision.intervals": 1,
            "revision.dailyRevisionLimit": 1,
            "revision.prioritizeOverdue": 1,
            "defaults.language": 1,
            "defaults.fontSize": 1,
            version: 1,
            updatedAt: 1,
        },
        budget
    );

    const mithra = await readExportCollection(
        "mithrasettings",
        {
            _id: 0,
            key: 1,
            enabled: 1,
            provider: 1,
            model: 1,
            timeout: 1,
            maxOutputTokens: 1,
            dailyStudentLimit: 1,
            version: 1,
            updatedAt: 1,
        },
        budget
    );

    const security = await readExportCollection(
        "securitysettings",
        {
            _id: 0,
            key: 1,
            sessionHours: 1,
            maxLoginAttempts: 1,
            loginWindowMinutes: 1,
            minimumPasswordLength: 1,
            version: 1,
            updatedAt: 1,
        },
        budget
    );

    return {
        metadata: {
            application: "MISSION KHAKI",
            exportType: "configuration",
            formatVersion: 1,
            exportedAt: new Date().toISOString(),
        },

        data: {
            platform: platform[0] ?? null,
            mission: mission[0] ?? null,
            learning: learning[0] ?? null,
            mithra: mithra[0] ?? null,
            security: security[0] ?? null,
        },
    };
}