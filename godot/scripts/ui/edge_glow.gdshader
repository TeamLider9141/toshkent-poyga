shader_type canvas_item;
uniform vec4 tint : source_color = vec4(1.0, 0.2, 0.5, 1.0);
uniform float strength = 0.0;
void fragment() {
	vec2 d = abs(UV - 0.5) * 2.0;
	float edge = smoothstep(0.62, 1.05, max(d.x, d.y));
	COLOR = vec4(tint.rgb, edge * strength);
}
