shader_type spatial;
// UV.x: metres from the centre, UV.y: metres along the road. UV2.x: half width, UV2.y: curvature.
uniform vec3 asphalt : source_color = vec3(0.13, 0.135, 0.15);
uniform vec3 paint : source_color = vec3(0.9);
uniform vec3 kerb : source_color = vec3(0.85, 0.12, 0.1);

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void fragment() {
	float side = UV.x;
	float edge = UV2.x - abs(side);
	vec3 c = asphalt * (0.92 + 0.14 * hash(floor(UV * 6.0)));
	float aa = fwidth(side) + 0.001;
	float line = smoothstep(0.35 - aa, 0.35, edge) * (1.0 - smoothstep(0.5, 0.5 + aa, edge));
	float dash = step(fract(UV.y / 8.0), 0.4) * (1.0 - smoothstep(0.07, 0.07 + aa, abs(side)));
	c = mix(c, paint, clamp(line + dash * 0.6, 0.0, 1.0));
	float bend = smoothstep(0.006, 0.009, abs(UV2.y));
	float block = step(0.5, fract(UV.y / 3.0));
	c = mix(c, mix(kerb, paint, block), bend * (1.0 - smoothstep(0.35 - aa, 0.35, edge)));
	// Start line: three rows of squares at zero.
	if (UV.y < 2.4 && UV2.x > 5.0) {
		float square = mod(floor(side / 0.8) + floor(UV.y / 0.8), 2.0);
		c = mix(vec3(0.02), paint, square);
	}
	ALBEDO = c;
	ROUGHNESS = 0.9;
	SPECULAR = 0.2;
}
