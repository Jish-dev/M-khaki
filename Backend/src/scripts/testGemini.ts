import "dotenv/config";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing.");
}

const models = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-3.7-flash",
  "gemini-3.8-flash",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
];

async function testModels() {
  console.log("\nMITHRA AI - MODEL TEST\n");

  for (const model of models) {
    try {
      console.log(`Testing: ${model}`);

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey!,
          },

          signal: AbortSignal.timeout(30000),

          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: 'Return only this JSON: {"status":"working"}',
                  },
                ],
              },
            ],

            generationConfig: {
              responseMimeType: "application/json",
              maxOutputTokens: 1024,
            },
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        const text = data.candidates?.[0]?.content?.parts
          ?.filter((part: { thought?: boolean }) => !part.thought)
          .map((part: { text?: string }) => part.text || "")
          .join("");

        try {
          const result = JSON.parse(text || "");

          if (result.status === "working") {
            console.log(`SUCCESS: ${model}`);
            console.log("Valid JSON response received.");
            console.log(`\nGEMINI_MODEL=${model}\n`);
            return;
          }
        } catch {
          // Continue testing other models.
        }

        console.log("Invalid or incomplete JSON response.");
      } else {
        console.log(
          `FAILED: ${response.status} - ${
            data.error?.message || "Unknown error"
          }`
        );

        if ([401, 403, 429].includes(response.status)) {
          console.log("Stopping: check permissions or quota.");
          return;
        }
      }

    } catch (error) {
      console.log(
        "ERROR:",
        error instanceof Error
          ? error.message
          : "Unknown error"
      );
    }

    await new Promise((resolve) =>
      setTimeout(resolve, 2000)
    );
  }

  console.log("\nNo working model found.");
}

void testModels();