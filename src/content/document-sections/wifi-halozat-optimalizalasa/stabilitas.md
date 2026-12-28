---
order: 6
---

<section id="stabilitas">
<h2>Kapcsolatstabilitás és célzott diagnosztika</h2>
<ol class="diagnostic-overview"><li><strong>Helyi adatátvitel és Wireshark</strong> – a hiányzó pingválaszok okának vizsgálata.</li><li><strong>Két Wi-Fi-kliens összehasonlítása</strong> – annak ellenőrzése, hogy a mérőlaptop befolyásolja-e az eredményeket.</li><li><strong>Terheléses vizsgálat</strong> – a HALNy működésének vizsgálata intenzív hálózathasználat mellett.</li></ol>
<div class="wifi-gallery diagnostics-gallery" aria-label="Kapcsolatstabilitás és célzott diagnosztika" tabindex="0"><span class="count" aria-live="polite"></span>
<div class="gallery-stage">
<div class="slide" >
<div class="diagnostic-block" id="helyi-atvitel">
<h3 class="diagnostic-slide-title">1. Helyi adatátvitel és Wireshark</h3>
<p class="diagnostic-slide-intro">K1 állapotban egy vezetékes szerver és a Wi-Fi-n csatlakozó laptop között mértem <strong>adatátviteli sebességet</strong> iPerf3 segítségével. A méréseket a P1 és P6 mérőpontokon végeztem.</p>
<figure class="chart">
<div class="chart-scroll"><a class="zoom" href="/media/wifi-halozat-optimalizalasa/tcp.svg" aria-label="Nagyítás: Helyi TCP-adatátvitel"><img loading="lazy" src="/media/wifi-halozat-optimalizalasa/tcp.svg" alt="Helyi TCP-adatátvitel"></a></div><figcaption class="evaluation">
<p>A P6 mérőponton kisebb adatátviteli sebességet mértem, ami a gyengébb Wi-Fi-kapcsolatra utal. A Wireshark-felvételeken a HALNy és a vezetékes szerver válaszideje egy időben is megugrott, ezért érdemes volt megvizsgálni a mérőlaptop szerepét is.</p></figcaption></figure></div></div>
<div class="slide" hidden>
<div class="diagnostic-block" id="merokliens">
<h3 class="diagnostic-slide-title">2. Két Wi-Fi-kliens összehasonlítása</h3>
<div class="client-comparison">
<div class="client-intro">
<p>A válaszhiányok miatt P1-ben két laptopot hasonlítottam össze a HALNy 5 GHz-es Wi-Fi 6 hálózatán. Az eredeti adapter MediaTek MT7921, a másik Realtek. A jelszint −26 és −28 dBm, a PHY-sebesség mindkettőnél 1201 Mbit/s volt.</p></div>
<div class="client-results">
<div class="table-scroll" tabindex="0" role="region" aria-label="Kliens-összehasonlítás, görgethető táblázat">
<table><caption>P1 mérőpont · a helyi és az internetes célpont pingeredményei</caption>
<thead>
<tr><th scope="col">Kliens</th><th scope="col">Célpont</th><th scope="col">Válasz / kérés</th><th scope="col">Hiányzó válasz</th></tr></thead>
<tbody>
<tr><th scope="row">1. laptop · MediaTek MT7921</th><td>Helyi átjáró (ONT)</td><td>86 / 100</td><td>14 db (14%)</td></tr>
<tr><th scope="row">1. laptop · MediaTek MT7921</th><td>Internetes célpont (WAN)</td><td>100 / 100</td><td>0 db (0%)</td></tr>
<tr><th scope="row">2. laptop · Realtek</th><td>Helyi átjáró (ONT)</td><td>100 / 100</td><td>0 db (0%)</td></tr>
<tr><th scope="row">2. laptop · Realtek</th><td>Internetes célpont (WAN)</td><td>100 / 100</td><td>0 db (0%)</td></tr></tbody></table></div>
<figure class="client-linechart"><a class="zoom" href="/media/wifi-halozat-optimalizalasa/kliens-word-25.png" aria-label="Nagyítás: A két Wi-Fi-kliens válaszideje és válaszhiányai · eredeti Word-ábra"><img loading="lazy" src="/media/wifi-halozat-optimalizalasa/kliens-word-25.png" alt="A két Wi-Fi-kliens válaszideje és válaszhiányai · eredeti Word-ábra"></a><figcaption>A két laptop pingválaszideje és válaszhiányai.</figcaption></figure></div></div>
<div class="evaluation client-evaluation">
<p>A Realtek-adapteres laptopnál egyenletesebb volt a válaszidő, és nem jelentkeztek hiányzó válaszok. Ez arra utal, hogy a használt laptop vagy Wi-Fi-adapter is befolyásolhatja a mérési eredményeket, de önmagában nem bizonyít adapterhibát.</p></div></div></div>
<div class="slide" hidden>
<div class="diagnostic-block" id="terheleses-vizsgalat">
<h3 class="diagnostic-slide-title">3. Terheléses vizsgálat</h3>
<p class="diagnostic-slide-intro">A HALNy intenzív hálózathasználatát külön földszinti méréssel vizsgáltam, a Realtek-adapteres laptopról 200 helyi (ONT) és 100 internetes (WAN) pinget indítva. A diagram két adatsora saját kéréssorszámot használ, nem közös időskálát.</p>
<figure class="chart">
<div class="chart-scroll"><a class="zoom" href="/media/wifi-halozat-optimalizalasa/terheles.svg" aria-label="Nagyítás: Pingválaszidők a terheléses vizsgálatban"><img loading="lazy" src="/media/wifi-halozat-optimalizalasa/terheles.svg" alt="Pingválaszidők a terheléses vizsgálatban"></a></div><figcaption class="evaluation">
<p>Terhelés alatt minden pingre érkezett válasz, időnként azonban a válaszidő az egy másodpercet is meghaladta. Azonos helyen végzett, terhelés nélküli mérés hiányában a terhelés pontos hatása nem állapítható meg.</p></figcaption></figure></div></div></div>
<div class="controls"><button data-prev aria-label="Előző összehasonlítás">←</button><button data-next aria-label="Következő összehasonlítás">→</button></div></div></section>
