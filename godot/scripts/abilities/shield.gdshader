shader_type spatial;
render_mode blend_add, unshaded, cull_back, depth_draw_never, shadows_disabled;
uniform vec4 tint : source_color = vec4(0.3, 0.85, 1.0, 1.0);
uniform float strength = 1.0;
void fragment() {
	float rim = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.2);
	float band = 0.5 + 0.5 * sin(UV.y * 60.0 - TIME * 8.0);
	ALBEDO = tint.rgb;
	ALPHA = clamp((rim * 0.9 + 0.08 + band * 0.05) * strength, 0.0, 1.0);
}
