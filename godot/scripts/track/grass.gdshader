shader_type spatial;
uniform vec3 dark : source_color = vec3(0.13, 0.27, 0.13);
uniform vec3 light : source_color = vec3(0.2, 0.37, 0.17);
varying vec3 world;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = smoothstep(0.0, 1.0, fract(p));
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	// Mown stripes and patches: large shapes only, so that nothing flickers in the distance.
	float patch = noise(world.xz * 0.12) * 0.6 + noise(world.xz * 0.9) * 0.4;
	float stripe = step(0.5, fract(world.x / 16.0)) * 0.12;
	ALBEDO = mix(dark, light, clamp(patch + stripe, 0.0, 1.0));
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
