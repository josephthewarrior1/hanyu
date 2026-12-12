package com.hanyuflow.android;
import org.json.*;
/** Approximate fixed-grid reference geometry, never full handwriting recognition. */
final class InkRules {
 static double[][] points(JSONArray a)throws Exception{if(a.length()<1||a.length()>500)throw new IllegalArgumentException("Invalid stroke points");double[][] p=new double[a.length()][2];for(int i=0;i<a.length();i++){JSONArray v=a.getJSONArray(i);if(v.length()!=2)throw new IllegalArgumentException("Invalid point");for(int j=0;j<2;j++){double n=v.getDouble(j);if(!Double.isFinite(n)||n<0||n>1024)throw new IllegalArgumentException("Point outside drawing grid");p[i][j]=n;}}return p;}
 private static double distance(double[] a,double[] b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
 private static double[][] sample(double[][] p){double[] lengths=new double[p.length];for(int i=1;i<p.length;i++)lengths[i]=lengths[i-1]+distance(p[i-1],p[i]);double[][] out=new double[24][2];for(int n=0;n<24;n++){double at=lengths[lengths.length-1]*n/23;int next=1;while(next<lengths.length&&lengths[next]<at)next++;if(next>=p.length||lengths[lengths.length-1]==0){out[n]=p[p.length-1].clone();continue;}double span=lengths[next]-lengths[next-1],f=span==0?0:(at-lengths[next-1])/span;out[n]=new double[]{p[next-1][0]+f*(p[next][0]-p[next-1][0]),p[next-1][1]+f*(p[next][1]-p[next-1][1])};}return out;}
 static boolean strokeAgrees(JSONArray actual,JSONArray expected)throws Exception{double[][] a=points(actual),e=points(expected);if(distance(a[0],e[0])>190||distance(a[a.length-1],e[e.length-1])>190)return false;double[][] sa=sample(a),se=sample(e);double mean=0;for(int i=0;i<24;i++)mean+=distance(sa[i],se[i]);return mean/24<=150;}
 static boolean agrees(JSONArray actual,JSONArray expected,boolean caron)throws Exception{
  if(actual.length()>40)throw new IllegalArgumentException("Too many strokes");for(int i=0;i<actual.length();i++)points(actual.getJSONArray(i));
  if(caron&&actual.length()==2&&expected.length()==1){JSONArray joined=new JSONArray();JSONArray first=actual.getJSONArray(0),second=actual.getJSONArray(1);double[][] a=points(first),b=points(second);if(distance(a[a.length-1],b[0])>180)return false;for(int i=0;i<first.length();i++)joined.put(first.get(i));for(int i=0;i<second.length();i++)joined.put(second.get(i));if(joined.length()>500)throw new IllegalArgumentException("Use fewer points");return strokeAgrees(joined,expected.getJSONArray(0));}
  if(actual.length()!=expected.length())return false;for(int i=0;i<expected.length();i++)if(!strokeAgrees(actual.getJSONArray(i),expected.getJSONArray(i)))return false;return true;
 }
 /** Tone marks have categorical shape constraints; Hanzi's broad geometry cannot distinguish them. */
 static boolean toneAgrees(JSONArray actual,JSONArray expected,int tone)throws Exception{
  if(tone<0||tone>4)throw new IllegalArgumentException("Invalid tone");
  if(actual.length()>40)throw new IllegalArgumentException("Too many strokes");
  for(int i=0;i<actual.length();i++)points(actual.getJSONArray(i));
  if(tone==0)return actual.length()==0;
  if(actual.length()<1||actual.length()>(tone==3?2:1)||expected.length()!=1)return false;
  double[][] first=points(actual.getJSONArray(0)),p=first;
  if(actual.length()==2){double[][] second=points(actual.getJSONArray(1));if(distance(first[first.length-1],second[0])>120)return false;p=new double[first.length+second.length][2];System.arraycopy(first,0,p,0,first.length);System.arraycopy(second,0,p,first.length,second.length);}
  double[][] a=sample(p);JSONArray reduced=new JSONArray();for(double[] point:a)reduced.put(new JSONArray().put(point[0]).put(point[1]));
  // Retain placement/size guidance, then independently distinguish the mark's topology and slope.
  if(!strokeAgrees(reduced,expected.getJSONArray(0)))return false;
  double width=a[23][0]-a[0][0],dy=a[23][1]-a[0][1];if(width<300||backtrack(a,0,23,0,1)>width*.15)return false;
  if(tone==1)return Math.abs(dy)<=width*.10&&lineDeviation(a,0,23)<=width*.10;
  if(tone==2||tone==4){int direction=tone==2?-1:1;return dy*direction>=width*.35&&lineDeviation(a,0,23)<=width*.16&&backtrack(a,0,23,1,direction)<=Math.abs(dy)*.20+15;}
  int bottom=0;for(int i=1;i<24;i++)if(a[i][1]>a[bottom][1])bottom=i;
  double fraction=(a[bottom][0]-a[0][0])/width,depth=a[bottom][1]-Math.max(a[0][1],a[23][1]);
  return bottom>=4&&bottom<=19&&fraction>=.25&&fraction<=.75&&Math.abs(dy)<=width*.20&&depth>=Math.max(140,width*.25)
   &&lineDeviation(a,0,bottom)<=width*.18&&lineDeviation(a,bottom,23)<=width*.18
   &&backtrack(a,0,bottom,1,1)<=depth*.20+15&&backtrack(a,bottom,23,1,-1)<=depth*.20+15;
 }
 private static double backtrack(double[][] p,int from,int to,int axis,int direction){double total=0;for(int i=from+1;i<=to;i++)total+=Math.max(0,-direction*(p[i][axis]-p[i-1][axis]));return total;}
 private static double lineDeviation(double[][] p,int from,int to){double width=p[to][0]-p[from][0];if(width<=0)return Double.POSITIVE_INFINITY;double max=0;for(int i=from;i<=to;i++){double expected=p[from][1]+(p[i][0]-p[from][0])/width*(p[to][1]-p[from][1]);max=Math.max(max,Math.abs(p[i][1]-expected));}return max;}
}
