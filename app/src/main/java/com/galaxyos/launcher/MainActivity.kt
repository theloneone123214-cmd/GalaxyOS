package com.galaxyos.launcher

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import kotlin.math.cos
import kotlin.math.sin

private data class World(val name:String,val kind:String,val orbit:Float,val period:Double,val phase:Double,val tint:Color,val facts:String)
private val worlds=listOf(
 World("Mercury","Planet",.39f,87.969,252.3,Color(0xFFAAA49B),"Smallest planet; heavily cratered and closest to the Sun."),
 World("Venus","Planet",.72f,224.701,181.9,Color(0xFFE6B875),"Dense carbon-dioxide atmosphere and an extreme greenhouse effect."),
 World("Earth","Planet",1f,365.256,100.5,Color(0xFF4D9DFF),"Our home world, with liquid-water oceans and known life."),
 World("Mars","Planet",1.524f,686.98,355.4,Color(0xFFD97858),"The red planet; home to giant volcanoes and ancient river landscapes."),
 World("Jupiter","Planet",5.203f,4332.59,34.4,Color(0xFFD6AC83),"The largest planet, with a powerful magnetosphere and many moons."),
 World("Saturn","Planet",9.537f,10759.2,50.1,Color(0xFFE4D09A),"A gas giant famous for its extensive rings."),
 World("Uranus","Planet",19.19f,30688.5,314.1,Color(0xFF83D7D8),"An ice giant that rotates on its side."),
 World("Neptune","Planet",30.07f,60182.0,304.3,Color(0xFF557BEA),"A distant ice giant with supersonic winds."),
 World("Pluto","Dwarf planet",39.48f,90560.0,238.9,Color(0xFFC7A58B),"A complex icy world in the Kuiper Belt.")
)
class MainActivity:ComponentActivity(){override fun onCreate(savedInstanceState:Bundle?){super.onCreate(savedInstanceState);setContent{GalaxyExplorer()}}}

@Composable private fun GalaxyExplorer(){
 val today= remember{LocalDate.now()}
 var offset by remember{mutableFloatStateOf(0f)}
 var playing by remember{mutableStateOf(false)}
 var speed by remember{mutableFloatStateOf(30f)}
 var query by remember{mutableStateOf("")}
 var selected by remember{mutableStateOf<World?>(null)}
 var zoom by remember{mutableFloatStateOf(1f)}
 val date=remember(offset,today){today.plusDays(offset.toLong())}
 val label=remember(date){date.format(DateTimeFormatter.ofPattern("d MMM yyyy"))}
 val filtered=worlds.filter{it.name.contains(query,true)}
 LaunchedEffect(playing,speed){while(playing){delay(100);offset=(offset+speed).coerceIn(-36525f,36525f);if(kotlin.math.abs(offset)>=36525f)playing=false}}
 MaterialTheme(colorScheme=darkColorScheme(background=Color(0xFF050817),surface=Color(0xFF101A30),primary=Color(0xFF7BC8FF),onBackground=Color.White,onSurface=Color.White)){
  Column(Modifier.fillMaxSize().background(Color(0xFF050817))){
   Row(Modifier.fillMaxWidth().padding(horizontal=20.dp,vertical=14.dp),verticalAlignment=Alignment.CenterVertically){
    Column(Modifier.weight(1f)){Text("GALAXYOS",fontSize=22.sp,fontWeight=FontWeight.Black,letterSpacing=4.sp);Text("SPACE • TIME • DISCOVERY",color=Color(0xFF91A4C8),fontSize=10.sp,letterSpacing=2.sp)}
    TextButton(onClick={selected=null;query=""}){Text("UNIVERSE")}
   }
   OutlinedTextField(query,{query=it},Modifier.fillMaxWidth().padding(horizontal=16.dp),singleLine=true,placeholder={Text("Find a planet or celestial object…")},shape=RoundedCornerShape(18.dp))
   Box(Modifier.weight(1f).fillMaxWidth()){
    Canvas(Modifier.fillMaxSize().pointerInput(Unit){detectTransformGestures{_,_,scale,_->zoom=(zoom*scale).coerceIn(.65f,2.5f)}}){
     val c=Offset(size.width*.5f,size.height*.47f);val unit=minOf(size.width,size.height)*.0125f*zoom
     repeat(180){i->val x=(i*173%size.width.toInt()).toFloat();val y=(i*293%size.height.toInt()).toFloat();drawCircle(Color.White.copy(alpha=if(i%13==0).8f else .25f),if(i%13==0)1.7f else .7f,Offset(x,y))}
     worlds.forEach{w->val r=w.orbit*unit*1.12f;drawOval(Color(0x444F719F),Offset(c.x-r,c.y-r*.57f),androidx.compose.ui.geometry.Size(r*2,r*1.14f),style=Stroke(1.dp.toPx()))}
     val sun=unit*2.7f;drawCircle(Color(0x33FF9B37),sun*2.4f,c);drawCircle(Brush.radialGradient(listOf(Color(0xFFFFF6B8),Color(0xFFFFB83F),Color(0xFFE86B24)),c,sun),sun,c)
     worlds.forEach{w->val a=Math.toRadians(w.phase)+2.0*Math.PI*offset.toDouble()/w.period;val r=w.orbit*unit*1.12f;val p=Offset(c.x+cos(a).toFloat()*r,c.y+sin(a).toFloat()*r*.57f);val pr=if(w.orbit<2)4.5f else 5.5f;drawCircle(w.tint.copy(alpha=.22f),pr*2.2f*zoom,p);drawCircle(Brush.radialGradient(listOf(Color.White.copy(alpha=.8f),w.tint,w.tint.copy(alpha=.55f)),p,pr*1.3f*zoom),pr*zoom,p)}
    }
    Text("Illustrative orbital model • not live ephemeris data",Modifier.align(Alignment.TopCenter).padding(top=8.dp),color=Color(0xFF8192B3),fontSize=9.sp)
    if(selected==null){LazyColumn(Modifier.align(Alignment.BottomStart).fillMaxWidth().heightIn(max=180.dp).padding(horizontal=14.dp),verticalArrangement=Arrangement.spacedBy(6.dp)){items(filtered){w->Row(Modifier.fillMaxWidth().background(Color(0xE6101A30),RoundedCornerShape(14.dp)).clickable{selected=w}.padding(12.dp),verticalAlignment=Alignment.CenterVertically){Box(Modifier.size(12.dp).background(w.tint,RoundedCornerShape(50)));Spacer(Modifier.width(10.dp));Text(w.name,fontWeight=FontWeight.SemiBold,modifier=Modifier.weight(1f));Text(w.kind.uppercase(),color=Color(0xFF91A4C8),fontSize=9.sp)}}}}
    else{Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(14.dp).background(Color(0xF0101A30),RoundedCornerShape(20.dp)).padding(16.dp)){Text(selected!!.name,fontSize=21.sp,fontWeight=FontWeight.Bold);Text(selected!!.kind,color=selected!!.tint,fontSize=11.sp);Spacer(Modifier.height(6.dp));Text(selected!!.facts,color=Color(0xFFC0CDE5),fontSize=13.sp);TextButton(onClick={selected=null}){Text("BACK TO SYSTEM")}}}
   }
   Column(Modifier.fillMaxWidth().background(Color(0xFF0B1325)).padding(horizontal=18.dp,vertical=10.dp)){
    Row(verticalAlignment=Alignment.CenterVertically){Column(Modifier.weight(1f)){Text("TIME MACHINE",color=Color(0xFF91A4C8),fontSize=10.sp,letterSpacing=2.sp);Text(label,fontSize=19.sp,fontWeight=FontWeight.Bold)};FilledTonalButton(onClick={playing=!playing}){Text(if(playing)"PAUSE" else "PLAY")}}
    Slider(value=offset,onValueChange={offset=it;playing=false},valueRange=-36525f..36525f)
    Row(verticalAlignment=Alignment.CenterVertically){Text("−100 YEARS",fontSize=9.sp,color=Color(0xFF8192B3));Spacer(Modifier.weight(1f));TextButton(onClick={offset=0f;playing=false}){Text("TODAY")};Spacer(Modifier.weight(1f));Text("+100 YEARS",fontSize=9.sp,color=Color(0xFF8192B3))}
    Row(verticalAlignment=Alignment.CenterVertically){Text("SPEED",fontSize=9.sp,color=Color(0xFF91A4C8));Slider(speed,{speed=it},Modifier.weight(1f),valueRange=1f..365f);Text("\${speed.toInt()} d/s",fontSize=10.sp)}
   }
  }
 }
}
