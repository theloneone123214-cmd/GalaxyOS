package com.galaxyos.launcher

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalDensity
import kotlin.math.cos
import kotlin.math.sin

private data class Planet(
    val name: String, val color: Color, val size: Float, val orbit: Float,
    val speed: Float, val moons: List<String>, val ringed: Boolean = false
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { GalaxyHome() }
    }
}

@Composable
private fun GalaxyHome() {
    val planets = remember {
        listOf(
            Planet("Mercury", Color(0xFF9B9690), 5f, .105f, 1.00f, listOf("Caloris Basin")),
            Planet("Venus", Color(0xFFE6B879), 8f, .155f, .72f, listOf("Cloud Deck")),
            Planet("Earth", Color(0xFF398BE8), 9f, .210f, .52f, listOf("Moon")),
            Planet("Mars", Color(0xFFC96D4B), 7f, .265f, .39f, listOf("Phobos", "Deimos")),
            Planet("Jupiter", Color(0xFFD6A477), 19f, .345f, .21f, listOf("Io", "Europa", "Ganymede", "Callisto")),
            Planet("Saturn", Color(0xFFE6D09A), 16f, .425f, .15f, listOf("Titan", "Enceladus"), true),
            Planet("Uranus", Color(0xFF83D5D8), 12f, .505f, .105f, listOf("Titania", "Oberon"), true),
            Planet("Neptune", Color(0xFF4169D8), 12f, .585f, .075f, listOf("Triton"))
        )
    }
    var selected by remember { mutableStateOf<Planet?>(null) }
    var selectedMoon by remember { mutableStateOf<String?>(null) }
    var zoom by remember { mutableFloatStateOf(1f) }
    var pan by remember { mutableStateOf(Offset.Zero) }
    var showAbout by remember { mutableStateOf(false) }
    val density = LocalDensity.current
    val transition = rememberInfiniteTransition(label = "planet-orbits")
    val orbitPhase by transition.animateFloat(0f, (Math.PI * 2).toFloat(),
        infiniteRepeatable(tween(120000, easing = LinearEasing), RepeatMode.Restart), label = "orbit")
    BackHandler(enabled = selectedMoon != null || selected != null) {
        if (selectedMoon != null) selectedMoon = null else selected = null
    }

    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF05091A), Color(0xFF01030A))))) {
        Canvas(
            Modifier.fillMaxSize()
                .pointerInput(Unit) {
                    detectTransformGestures { _, delta, scale, _ ->
                        zoom = (zoom * scale).coerceIn(.65f, 2.2f)
                        pan += delta
                    }
                }
                .pointerInput(zoom, pan, orbitPhase, selected) {
                    detectTapGestures { tap ->
                        if (selected == null) {
                            val center = Offset(size.width / 2f + pan.x, size.height * .48f + pan.y)
                            val orbitScale = size.minDimension * zoom
                            planets.forEach { planet ->
                                val angle = orbitPhase * planet.speed + planets.indexOf(planet) * .74f
                                val point = Offset(
                                    center.x + cos(angle) * orbitScale * planet.orbit,
                                    center.y + sin(angle) * orbitScale * planet.orbit * .72f
                                )
                                if ((tap - point).getDistance() < with(density) { (planet.size + 16f).dp.toPx() }) selected = planet
                            }
                        }
                    }
                }
        ) {
            val center = Offset(size.width / 2f + pan.x, size.height * .48f + pan.y)
            val scale = size.minDimension * zoom
            // Deep-space star field
            repeat(150) { i ->
                val x = (i * 193 % size.width.toInt()).toFloat()
                val y = (i * 317 % size.height.toInt()).toFloat()
                drawCircle(Color.White.copy(alpha = if (i % 9 == 0) .8f else .25f), if (i % 11 == 0) 1.8.dp.toPx() else .8.dp.toPx(), Offset(x, y))
            }
            // Orbit tracks
            planets.forEach { planet ->
                val rx = scale * planet.orbit
                val ry = rx * .72f
                drawOval(Color(0x334E668F), topLeft = Offset(center.x-rx, center.y-ry), size = Size(rx*2, ry*2), style = Stroke(1.dp.toPx()))
            }
            // Sun glow and layered photosphere
            val sunR = 27.dp.toPx()
            drawCircle(Color(0x22FF8C32), sunR * 3.4f, center)
            drawCircle(Color(0x44FFB33D), sunR * 2.25f, center)
            drawCircle(Brush.radialGradient(listOf(Color(0xFFFFF4B0), Color(0xFFFFC247), Color(0xFFE96A22)), center, sunR), sunR, center)
            // Orbiting planets, individually shaded
            planets.forEach { planet ->
                val angle = orbitPhase * planet.speed + planets.indexOf(planet) * .74f
                val point = Offset(center.x + cos(angle) * scale * planet.orbit, center.y + sin(angle) * scale * planet.orbit * .72f)
                val r = planet.size.dp.toPx() * zoom.coerceAtMost(1.5f)
                if (planet.ringed) {
                    rotate(-18f, point) {
                        drawOval(Color(0x99D9C49A), Offset(point.x-r*1.8f, point.y-r*.45f), Size(r*3.6f, r*.9f), style = Stroke(width = r*.24f))
                    }
                }
                drawCircle(planet.color.copy(alpha = .18f), r*1.8f, point)
                drawCircle(Brush.radialGradient(listOf(Color.White.copy(alpha=.8f), planet.color, planet.color.copy(alpha=.55f)), point, r*1.35f), r, point)
                if (planet.name == "Earth") {
                    drawCircle(Color(0xFF6CCB83), r*.30f, point + Offset(r*.22f, -r*.10f))
                    drawCircle(Color(0xFF6CCB83), r*.18f, point + Offset(-r*.30f, r*.20f))
                }
            }
        }

        Column(Modifier.align(Alignment.TopCenter).padding(top = 38.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text("SOLAR SYSTEM", color = Color.White, fontSize = 21.sp, fontWeight = FontWeight.Bold, letterSpacing = 3.sp)
            Text(if (selectedMoon != null) selectedMoon!! else selected?.name ?: "Explore the planets", color = Color(0xFF9EACCE), fontSize = 12.sp)
        }

        if (selected == null) {
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(bottom = 22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("TAP A PLANET  •  PINCH TO ZOOM  •  DRAG TO PAN", color = Color(0xFF8998B8), fontSize = 9.sp, letterSpacing = 1.sp)
                Spacer(Modifier.height(9.dp))
                LazyRow(contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(planets) { planet ->
                        TextButton(onClick = { selected = planet }, colors = ButtonDefaults.textButtonColors(contentColor = planet.color),
                            modifier = Modifier.background(Color(0xCC111A30), RoundedCornerShape(18.dp))) {
                            Text(planet.name, fontSize = 10.sp)
                        }
                    }
                }
            }
        } else if (selectedMoon == null) {
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(18.dp)
                .background(Color(0xF0101A30), RoundedCornerShape(22.dp)).padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(selected!!.name, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text("Explore this planet's moons and collections.", color = Color(0xFF9EACCE), fontSize = 12.sp)
                selected!!.moons.forEach { moon ->
                    TextButton(onClick = { selectedMoon = moon }, modifier = Modifier.fillMaxWidth()) {
                        Text("◉   $moon", color = Color(0xFFD7E2FF))
                    }
                }
                TextButton(onClick = { selected = null }) { Text("← Back to solar system") }
            }
        } else {
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(18.dp)
                .background(Color(0xF0101A30), RoundedCornerShape(22.dp)).padding(16.dp)) {
                Text(selectedMoon!!, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text("Nested collections will become real folders in a future milestone.", color = Color(0xFFB8C5E3), fontSize = 13.sp)
                TextButton(onClick = { selectedMoon = null }) { Text("← Back to " + selected!!.name) }
            }
        }

        TextButton(onClick = { showAbout = true }, modifier = Modifier.align(Alignment.TopEnd).padding(top = 25.dp, end = 10.dp)) {
            Text("⋮", color = Color.White, fontSize = 24.sp)
        }
        if (showAbout) AlertDialog(onDismissRequest = { showAbout = false }, title = { Text("GalaxyOS · Solar System") },
            text = { Text("Eight animated planets orbit the Sun. Planet sizes, distances and orbital speeds are stylized for a phone display, not to astronomical scale. Pinch to zoom and drag to pan.") },
            confirmButton = { TextButton(onClick = { showAbout = false }) { Text("Got it") } })
    }
}
