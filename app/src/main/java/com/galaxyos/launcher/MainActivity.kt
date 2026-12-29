package com.galaxyos.launcher

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalDensity
import kotlin.math.cos
import kotlin.math.sin

private data class Planet(val name: String, val color: Color, val moons: List<String>)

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
            Planet("Personal", Color(0xFF5DADE2), listOf("Photos", "Notes", "Documents")),
            Planet("Work", Color(0xFFE6A23C), listOf("Projects", "Reports")),
            Planet("Learning", Color(0xFF9B7EDE), listOf("Books", "Courses")),
            Planet("Media", Color(0xFFE879A8), listOf("Music", "Videos"))
        )
    }
    var selected by remember { mutableStateOf<Planet?>(null) }
    var selectedMoon by remember { mutableStateOf<String?>(null) }
    var zoom by remember { mutableFloatStateOf(1f) }
    var pan by remember { mutableStateOf(Offset.Zero) }
    var showAbout by remember { mutableStateOf(false) }
    val density = LocalDensity.current
    BackHandler(enabled = selectedMoon != null || selected != null) {
        if (selectedMoon != null) selectedMoon = null else selected = null
    }

    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF080D20), Color(0xFF02040B))))) {
        Canvas(
            Modifier.fillMaxSize()
                .pointerInput(zoom, pan, selected) {
                    detectTransformGestures { _, delta, scale, _ ->
                        zoom = (zoom * scale).coerceIn(0.65f, 1.8f)
                        pan += delta
                    }
                }
                .pointerInput(Unit) {
                    detectDragGestures { change, drag ->
                        change.consume()
                        pan += drag
                    }
                }
                .pointerInput(zoom, pan, selected) {
                    detectTapGestures { tap ->
                        if (selected == null) {
                            val center = Offset(size.width / 2 + pan.x, size.height / 2 + pan.y)
                            val baseRadius = with(density) { 125.dp.toPx() }
                            val extraRadius = with(density) { 48.dp.toPx() }
                            planets.forEachIndexed { index, planet ->
                                val angle = index * (Math.PI / 2.0) - Math.PI / 2.0
                                val radius = (baseRadius + (index % 2) * extraRadius) * zoom
                                val point = Offset(center.x + cos(angle).toFloat() * radius, center.y + sin(angle).toFloat() * radius)
                                if ((tap - point).getDistance() < with(density) { 38.dp.toPx() } * zoom) selected = planet
                            }
                        }
                    }
                }
        ) {
            val center = Offset(size.width / 2 + pan.x, size.height / 2 + pan.y)
            for (i in 1..4) drawCircle(
                Color(0x334B6B9B), i * 62.dp.toPx() * zoom, center,
                style = Stroke(width = 1.dp.toPx())
            )
            val starRadius = 25.dp.toPx() * zoom
            drawCircle(Color(0xFFFFC857), starRadius * 1.8f, center)
            drawCircle(Color(0xFFFFE7A0), starRadius, center)
            planets.forEachIndexed { index, planet ->
                val angle = index * (Math.PI / 2.0) - Math.PI / 2.0
                val radius = (125.dp.toPx() + (index % 2) * 48.dp.toPx()) * zoom
                val point = Offset(center.x + cos(angle).toFloat() * radius, center.y + sin(angle).toFloat() * radius)
                drawCircle(planet.color.copy(alpha = .22f), 29.dp.toPx() * zoom, point)
                drawCircle(planet.color, 18.dp.toPx() * zoom, point)
                drawCircle(Color.White.copy(alpha = .65f), 4.dp.toPx() * zoom, point + Offset(-5f, -6f))
            }
            repeat(90) { i ->
                val x = (i * 97 % size.width.toInt()).toFloat()
                val y = (i * 173 % size.height.toInt()).toFloat()
                drawCircle(Color.White.copy(alpha = if (i % 4 == 0) .65f else .22f), if (i % 7 == 0) 2.dp.toPx() else 1.dp.toPx(), Offset(x, y))
            }
        }

        Column(Modifier.align(Alignment.TopCenter).padding(top = 42.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text("GALAXY OS", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold, letterSpacing = 4.sp)
            val subtitle = when {
                selectedMoon != null -> "Inside " + selectedMoon
                selected != null -> "Inside " + selected!!.name
                else -> "Your space. Your universe."
            }
            Text(subtitle, color = Color(0xFF9EACCE), fontSize = 12.sp)
        }

        if (selected == null) {
            Row(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(horizontal = 18.dp, vertical = 28.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                planets.forEach { planet ->
                    Button(onClick = { selected = planet }, colors = ButtonDefaults.buttonColors(containerColor = Color(0xCC18233D)), contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp), modifier = Modifier.weight(1f)) {
                        Text(planet.name, fontSize = 11.sp, maxLines = 1)
                    }
                }
            }
            Text("Tap a planet to explore  •  Pinch to zoom", color = Color(0xFF71809F), fontSize = 11.sp, modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 88.dp))
        } else if (selectedMoon == null) {
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(22.dp).background(Color(0xEE101A30), MaterialTheme.shapes.large).padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(selected!!.name, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text("Choose a moon to enter this collection.", color = Color(0xFF9EACCE), fontSize = 12.sp)
                selected!!.moons.forEach { moon ->
                    TextButton(onClick = { selectedMoon = moon }, modifier = Modifier.fillMaxWidth()) {
                        Text("◉   $moon", color = Color(0xFFD7E2FF))
                    }
                }
                TextButton(onClick = { selected = null }) { Text("← Back to universe") }
            }
        } else {
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(22.dp).background(Color(0xEE101A30), MaterialTheme.shapes.large).padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(selectedMoon!!, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text("This moon is ready to become a real folder. File and app linking is the next development milestone.", color = Color(0xFFB8C5E3), fontSize = 13.sp)
                TextButton(onClick = { selectedMoon = null }) { Text("← Back to " + selected!!.name) }
            }
        }

        TextButton(onClick = { showAbout = true }, modifier = Modifier.align(Alignment.TopEnd).padding(top = 28.dp, end = 12.dp)) {
            Text("⋮", color = Color.White, fontSize = 24.sp)
        }
        if (showAbout) AlertDialog(
            onDismissRequest = { showAbout = false },
            title = { Text("GalaxyOS prototype") },
            text = { Text("Planets and moons are now directly tappable. Pinch to zoom and drag to pan. Real installed-app discovery, persistent folders, drag-and-drop and customization are planned next.") },
            confirmButton = { TextButton(onClick = { showAbout = false }) { Text("Got it") } }
        )
    }
}
