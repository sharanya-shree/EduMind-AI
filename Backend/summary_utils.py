import os
import json
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel("gemini-2.5-flash")


def generate_all_ai(text):

    if not text.strip():
        return {
            "summary": "",
            "main_concepts": "",
            "roadmap": "",
            "quiz": []
        }

    text = text[:15000]

    prompt = f"""
You are EduMind AI.

Analyze the following document.

Return ONLY valid JSON.

Do NOT use Markdown.

Do NOT use ```.

The response MUST follow EXACTLY this structure:

{{
  "summary": "A concise summary in exactly 6 sentences.",

  "main_concepts": "Return exactly 5-7 numbered concepts.Each concept on a separate line",

  "roadmap": "Step 1: ...\\nStep 2: ...\\nStep 3: ...\\nStep 4: ...\\nStep 5: ...",

  "quiz": [
    {{
      "question": "Question text",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "answer": "Correct Option",
      "explanation": "Brief explanation."
    }}
  ]
}}

Rules:

- Summary must contain exactly 6 sentences.
- Main concepts should contain 5–7 concepts with one-line explanations.
- Roadmap should be beginner-friendly and ordered from easiest to hardest.
- Generate exactly 5 quiz questions.
- Each quiz question must have exactly 4 options.
- The answer must exactly match one of the options.
- Return ONLY valid JSON.
- Do not include any text before or after the JSON.

Document:

{text}
"""

    response = model.generate_content(prompt)

    output = response.text.strip()

    output = (
        output
        .replace("```json", "")
        .replace("```", "")
        .strip()
    )

    try:
        return json.loads(output)
    except json.JSONDecodeError as e:
        raise Exception(f"Invalid JSON returned by Gemini: {e}")