import "dotenv/config";

import mongoose from "mongoose";

import {
    connectDB,
} from "../config/db.js";

import Subject from "../models/Subject.js";
import Topic from "../models/Topic.js";
import StudyPlan from "../models/StudyPlan.js";

import {
    SUBJECTS,
} from "../data/subjects.js";

import {
    STUDY_TOPICS,
} from "../data/studyTopics.js";

import {
    generateStudyPlans,
} from "../services/studyPlanGenerator.js";

const seedMission = async () => {
    try {
        await connectDB();

        await Promise.all([
            Subject.init(),
            Topic.init(),
            StudyPlan.init(),
        ]);

        console.log("");
        console.log(
            "================================="
        );
        console.log(
            "   MISSION KHAKI STUDY ENGINE"
        );
        console.log(
            "================================="
        );

        // ====================================
        // SEED SUBJECTS
        // ====================================

        let subjectCount = 0;
        let topicCount = 0;

        for (
            const [index, item]
            of SUBJECTS.entries()
        ) {
            const subject =
                await Subject.findOneAndUpdate(
                    {
                        slug: item.slug,
                    },
                    {
                        $setOnInsert: {
                            ...item,
                            order: index + 1,
                            isActive: true,
                        },
                    },
                    {
                        upsert: true,
                        returnDocument: "after",
                        runValidators: true,
                    }
                );

            if (!subject) {
                throw new Error(
                    `Subject creation failed: ${item.slug}`
                );
            }

            subjectCount++;

            // ==================================
            // SEED TOPICS
            // ==================================

            const topics =
                STUDY_TOPICS[item.slug] ?? [];

            for (
                const [topicIndex, title]
                of topics.entries()
            ) {
                const slug =
                    `${item.slug}-${topicIndex + 1}`;

                await Topic.updateOne(
                    {
                        subject: subject._id,
                        slug,
                    },
                    {
                        $setOnInsert: {
                            subject: subject._id,
                            title,
                            titleMl: title,
                            slug,
                            order: topicIndex + 1,
                            estimatedMinutes: 30,
                            difficulty: "beginner",
                            examTypes: ["CPO", "APB"],
                            sourceType: "manual",
                            verificationStatus: "pending",
                            status: "draft",
                        },
                    },
                    {
                        upsert: true,
                        runValidators: true,
                    }
                );

                topicCount++;
            }

            console.log(
                `Subject ready: ${item.name}`
            );
        }

        // ====================================
        // GENERATE STUDY PLANS
        // ====================================

        const plans = generateStudyPlans();

        const result = await StudyPlan.bulkWrite(
            plans.map((plan) => ({
                updateOne: {
                    filter: {
                        day: plan.day,
                    },

                    update: {
                        $setOnInsert: plan,
                    },

                    upsert: true,
                },
            }))
        );

        const totalMinutes = plans.reduce(
            (total, plan) =>
                total + plan.targetMinutes,
            0
        );

        console.log("");
        console.log(
            "================================="
        );

        console.log(
            `Subjects ready: ${subjectCount}`
        );

        console.log(
            `Topics ready: ${topicCount}`
        );

        console.log(
            `Generated days: ${plans.length}`
        );

        console.log(
            `New study plans: ${result.upsertedCount}`
        );

        console.log(
            `Planned study hours: ${totalMinutes / 60}`
        );

        console.log(
            "MISSION 150 SEED COMPLETED"
        );

        console.log(
            "================================="
        );
    } catch (error) {
        console.error(
            "Mission seed failed:",
            error
        );

        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

void seedMission();