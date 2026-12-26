// Mashina ovozlarini yasaydi: har dvigatel bir nechta aylanishda, gaz bilan va gazsiz hisoblanadi va halqa qilib yoziladi.
// Hisob Firing Order dasturidan (Meenic, MIT): https://github.com/Meenic/firing-order, v1.3.0. Uning firing-order.cpp fayli kerak:
//   g++ -O2 -std=c++17 -I<firing-order papkasi> ovozlar/yoz.cpp -o /tmp/yoz -pthread && /tmp/yoz ovozlar
// Natija: <mashina>.wav (mono, halqalar ketma-ket) va royxat.js (har halqaning aylanishi, gazi, joyi va kuchi).
#define FIRING_ORDER_NO_APP
#include "firing-order.cpp"
#include <thread>

struct Mashina { const char* nom; double past, tepa; EngineSpec s; };// past..tepa: yoziladigan aylanishlar
struct Halqa { double ayl, gaz; std::vector<double> x; double eshit = 0, f = 0; };// eshit: quloqqa bilinadigan kuchi, f: past..tepa oralig‘idagi o‘rni

static std::vector<Mashina> mashinalar() {
    const auto asl = makeEngines(); std::vector<Mashina> v;
    auto ol = [&](const char* nom) { for (const auto& e : asl) if (e.name == nom) return e; std::fprintf(stderr, "%s yo'q\n", nom); std::exit(1); };
    auto qosh = [&](const char* nom, double idle, double max, EngineSpec s) {
        s.idle = idle; s.redline = max; s.crackle = 0; s.catalyst = 1;// yakka portlash halqada takrorlanib, taqillab qolardi
        s.inLevel *= 1.5; s.mechLevel *= 2;// kamera mashinaga yaqin: havo olish va klapan ovozi ham eshitiladi
        v.push_back({nom, idle * 1.1, max * 0.97, s});
    };

    EngineSpec j;// VAZ-2106: 1,6 litr, karbyurator, quyma kollektor, ikkita glushitel
    j.cyl = layout(even(4), {0}, {0.42, 0.50, 0.46, 0.54}); j.litres = 1.57; j.boreStroke = 0.99; j.compression = 8.5; j.inertia = 0.13;
    j.breath = 0.95; j.burnVar = 0.07; j.headerDia = 0.036; j.exhaust = {{0.9, 0.045, 6500, 0.96}, {0.45, 0.120, 3200, 0.94}, {1.0, 0.045, 7500, 0.97}, {0.35, 0.042, 8500, 0.97}};
    j.steep = 1.05; j.crackle = 0.15; j.inLevel = 0.50; j.mechLevel = 0.30; j.gearWhine = 0.30; j.block = {{950, 2100, 3900}};
    qosh("jiguli", 850, 7400, j);

    EngineSpec b = ol("Turbo Straight-six");// BMW S58: qatorasiga olti silindr, har uchtasiga bitta turbina
    b.cyl = layout(even(6), {0, 1}, {0.30, 0.33, 0.28, 0.35, 0.31, 0.29}); b.compression = 9.3; b.boostBar = 1.3; b.spool = 0.8;
    b.exhaust = {{0.15, 0.050, 3800, 0.85}, {1.6, 0.070, 8000, 0.97}, {0.40, 0.140, 3600, 0.95}, {0.50, 0.066, 9500, 0.97}}; b.crossAfter = 1; b.crossMix = 0.6; b.steep = 1.15;
    qosh("bmw", 800, 7200, b);

    qosh("batmobil", 900, 7000, ol("Supercharged V8"));

    EngineSpec c = ol("Turbo Straight-six");// Chiron: 8 litr, W16, to‘rt turbina
    c.cyl = layout(even(16), {0, 1}, {0.34, 0.36, 0.33, 0.37, 0.35, 0.32, 0.38, 0.36}); c.litres = 8.0; c.boreStroke = 1.0; c.compression = 9.0; c.inertia = 0.35;
    c.headerDia = 0.040; c.exhaust = {{0.20, 0.066, 3800, 0.87}, {1.3, 0.085, 7500, 0.97}, {0.40, 0.170, 3200, 0.95}, {0.45, 0.085, 9000, 0.97}}; c.crossAfter = 1; c.crossMix = 0.4;
    c.boostBar = 1.6; c.spool = 1.2; c.whistle = 1.4; c.steep = 1.15; c.plenum = 8;
    qosh("chiron", 750, 7200, c);

    EngineSpec a = ol("Grand Tourer V12"); a.steep = 1.25; a.crackle = 0.6;// Aventador: 6,5 litr V12
    qosh("aventador", 900, 8400, a);
    qosh("italia", 950, 9000, ol("Flat-plane V8"));// 458: 4,5 litr V8
    return v;
}

constexpr int SRC = 32000;// fayldagi chastota; hisob 48000 da yuradi
static Halqa yoz(const EngineSpec& s, double ayl, double gaz) {
    // Bitta sikl (720 gradus) butun son namunaga, halqa esa butun son siklga teng: ulangan joyi bilinmaydi.
    const int sikl = static_cast<int>(std::lround(RATE * 120.0 / ayl)); int n = static_cast<int>(std::ceil(0.8 * RATE / sikl)); while (n * sikl % 3) ++n;
    const int L = n * sikl, F = std::max(sikl, RATE / 20); ayl = RATE * 120.0 / sikl;
    Engine e(s); Studio st; st.levelControl = 0; st.volume = 0.35; e.warmStart(); e.hold(ayl, gaz);
    const int isit = static_cast<int>(std::ceil(6.0 * RATE / sikl)) * sikl; std::vector<float> b(2 * static_cast<size_t>(isit + L + F)); st.render(e, b.data(), isit + L + F);
    std::vector<double> x(L + F); for (int i = 0; i < L + F; ++i) x[i] = 0.5 * (b[2 * (isit + i)] + b[2 * (isit + i) + 1]);
    for (int i = 0; i < F; ++i) { const double w = smooth01(static_cast<double>(i) / F); x[i] = x[i] * w + x[L + i] * (1 - w); }
    // 48000 -> 32000, halqa bo‘ylab aylanma filtr bilan.
    Halqa h{ayl, gaz, std::vector<double>(L * 2 / 3)}; const double fc = 0.62; const int T = 32;
    for (size_t i = 0; i < h.x.size(); ++i) {
        const double p = i * 1.5; const int m = static_cast<int>(std::floor(p)); double y = 0;
        for (int k = m - T; k <= m + T; ++k) { const double d = p - k, q = d == 0 ? fc : std::sin(PI * fc * d) / (PI * d); y += x[((k % L) + L) % L] * q * (std::fabs(d) < T ? 0.5 + 0.5 * std::cos(PI * d / T) : 0); }
        h.x[i] = y;
    }
    double o = 0; for (double v : h.x) o += v / h.x.size(); for (double& v : h.x) v -= o;
    // Telefon va noutbuk karnayi 150 Hz dan pastini deyarli chiqarmaydi. Shuning uchun yuqori garmonikalar kuchaytiriladi,
    // balandlik ham o‘sha karnayda eshitiladigan qismi bo‘yicha tenglashtiriladi. Ikki marta aylantiriladi: filtr halqaga o‘rnashsin.
    double cho = 0; for (double v : h.x) cho = std::max(cho, std::fabs(v));
    OnePole b1, p1, p2; b1.set(320, SRC); p1.set(250, SRC); p2.set(250, SRC); std::vector<double> y(h.x.size());
    for (int t = 0; t < 2; ++t) for (size_t i = 0; i < y.size(); ++i) { const double v = std::tanh(1.6 * h.x[i] / cho), u = 0.22 * v + 2 * b1.hp(v), q = p2.hp(p1.hp(u)); y[i] = u; if (t) h.eshit += (q * q + 0.02 * u * u) / y.size(); }
    h.x = y; h.eshit = std::sqrt(h.eshit);
    return h;
}

int main(int argc, char** argv) {
    if (argc < 2) { std::puts("yoz <papka>"); return 1; }
    const std::string P = std::string(argv[1]) + "/"; const auto M = mashinalar(); std::vector<std::vector<Halqa>> H(M.size()); std::vector<std::thread> T;
    for (size_t i = 0; i < M.size(); ++i) T.emplace_back([&, i] {
        flushDenormals();
        for (const double gaz : {1.0, 0.0}) { const int n = gaz > 0 ? 7 : 5; for (int k = 0; k < n; ++k) { const double a = M[i].past * std::pow(M[i].tepa / M[i].past, k / (n - 1.0)); H[i].push_back(yoz(M[i].s, a, gaz)); H[i].back().f = (a - M[i].past) / (M[i].tepa - M[i].past); } }
    });
    for (auto& t : T) t.join();
    FILE* r = std::fopen((P + "royxat.js").c_str(), "wb"); if (!r) return 1;
    std::fprintf(r, "// yoz.cpp yozgan, qo‘lda o‘zgartirilmaydi. Halqa: [aylanish, gaz, boshi, uzunligi, kuchi], boshi va uzunligi namunada.\nexport const CHASTOTA = %d;\nexport const DVIGATEL = {\n", SRC);
    for (size_t i = 0; i < M.size(); ++i) {
        // Fayldagi halqalar iloji boricha baland yoziladi, o‘yindagi kuchi esa royxat.js da: aylanish bilan bir tekis o‘sadi, gazsiz ancha past.
        std::vector<unsigned char> d; std::string q; size_t bosh = 0;
        for (auto& h : H[i]) {
            double cho = 0; for (double v : h.x) cho = std::max(cho, std::fabs(v)); const double k = std::min(0.2 / h.eshit, 0.97 / cho), kuch = h.gaz > 0 ? 0.42 + 0.58 * h.f : 0.2 + 0.12 * h.f;
            for (double v : h.x) { const int s = static_cast<int>(std::lround(v * k * 32767)); d.push_back(s & 255); d.push_back((s >> 8) & 255); }
            char t[96]; std::snprintf(t, sizeof t, "[%.1f, %g, %zu, %zu, %.3f], ", h.ayl, h.gaz, bosh, h.x.size(), kuch * 0.2 / (h.eshit * k)); q += t; bosh += h.x.size();
            std::printf("%-10s %6.0f gaz %g  %zu namuna  kuchi %.4f  cho'qqi/kuch %.1f\n", M[i].nom, h.ayl, h.gaz, h.x.size(), h.eshit, cho / h.eshit);
        }
        FILE* f = std::fopen((P + M[i].nom + ".wav").c_str(), "wb"); if (!f) return 1;
        auto son = [&](uint32_t v, int n) { for (int k = 0; k < n; ++k) std::fputc((v >> (8 * k)) & 255, f); };
        std::fwrite("RIFF", 1, 4, f); son(36 + d.size(), 4); std::fwrite("WAVEfmt ", 1, 8, f); son(16, 4); son(1, 2); son(1, 2); son(SRC, 4); son(SRC * 2, 4); son(2, 2); son(16, 2); std::fwrite("data", 1, 4, f); son(d.size(), 4);
        std::fwrite(d.data(), 1, d.size(), f); std::fclose(f);
        q.resize(q.size() - 2); std::fprintf(r, "  %s: [%s],\n", M[i].nom, q.c_str());
    }
    std::fprintf(r, "};\n"); std::fclose(r); return 0;
}
