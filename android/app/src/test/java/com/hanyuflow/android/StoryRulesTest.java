package com.hanyuflow.android;
import org.json.JSONObject;
import org.junit.Test;
import static org.junit.Assert.*;

public class StoryRulesTest {
    public StoryRulesTest() throws Exception {}
    private final JSONObject story=new JSONObject("{\"correct\":1,\"chunks\":[\"我\",\"很好\"]}");
    @Test public void sequentialAndRepeatable() throws Exception {
        int state=0;
        for(int stage=0;stage<=4;++stage) {
            JSONObject value=new JSONObject().put("stage",stage).put("option",1).put("chunks",story.getJSONArray("chunks"));
            state=StoryRules.advance(story,state,value);
            assertEquals(stage+1,state);
            assertEquals(state,StoryRules.advance(story,state,value));
        }
        assertEquals(5,StoryRules.advance(story,state,new JSONObject().put("stage",0)));
    }
    @Test public void noSkippingOrWrongAnswers() {
        assertThrows(IllegalArgumentException.class,()->StoryRules.advance(story,1,new JSONObject().put("stage",4)));
        assertThrows(IllegalArgumentException.class,()->StoryRules.advance(story,2,new JSONObject().put("stage",2).put("option",0)));
        assertThrows(IllegalArgumentException.class,()->StoryRules.advance(story,3,new JSONObject("{\"stage\":3,\"chunks\":[\"很好\",\"我\"]}")));
    }
}
