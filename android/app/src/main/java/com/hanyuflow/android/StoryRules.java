package com.hanyuflow.android;

import org.json.JSONArray;
import org.json.JSONObject;

/** A completed practice is evidence of two solved tasks, not pronunciation mastery. */
final class StoryRules {
    static int advance(JSONObject story, int saved, JSONObject answer) throws Exception {
        int stage = answer.getInt("stage");
        if (stage < 0 || stage > 4 || stage > saved)
            throw new IllegalArgumentException("Open the previous section first.");
        if (stage == 2 && answer.getInt("option") != story.getInt("correct"))
            throw new IllegalArgumentException("Check the dialogue again.");
        if (stage == 3) {
            JSONArray chunks = story.getJSONArray("chunks"), input = answer.getJSONArray("chunks");
            if (input.length() != chunks.length()) throw new IllegalArgumentException("Incomplete phrase.");
            for (int i=0; i<chunks.length(); ++i)
                if (!chunks.getString(i).equals(input.getString(i)))
                    throw new IllegalArgumentException("Check your word order.");
        }
        return Math.max(saved, stage + 1);
    }
}
