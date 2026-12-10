<h1 align="center">BeatMesch</h1>

<p align="center">
  <b>Słuchaj muzyki po swojemu.</b><br>
  Szybki odtwarzacz dla Windows z wyszukiwaniem w wielu serwisach, bez irytujących reklam i z pięknym podsumowaniem roku.
</p>

<p align="center">
  <img src="docs/screenshot-home.png" alt="Ekran główny BeatMesch" width="800">
</p>

---

## ✨ Co potrafi

**🔎 Wyszukiwanie w jednym miejscu**
Szukaj utworów i artystów albo wklej link ze Spotify lub Deezera. Wyniki pochodzą z wielu źródeł: Deezer, iTunes, Audius, Jamendo i YouTube Music. Wykonawca, którego wpiszesz, dostaje własną kartę z profilem.

**🎧 Odtwarzanie bez zgrzytów**
- Następny utwór ładuje się w tle, więc przejście jest szybkie.
- Reklamy w YouTube Music są wyciszane i przewijane do końca.
- Opcja „Pomiń koniec utworu” przechodzi do następnego, zanim się skończy.
- Tytuły są czyszczone z nawiasów, np. `(Official Video)`, a w ustawieniach możesz to wyłączyć.

**📂 Biblioteka**
Polubione utwory, historia, własne playlisty i importowanie playlist ze Spotify i Deezera.

**🎨 Personalizacja**
- Kolor akcentu (siedem gotowych kolorów albo własny)
- Tło dopasowujące się do okładki grającego utworu, które można wyłączyć
- Intensywność poświaty tła
- Skala interfejsu (80–120%)
- Domyślna głośność po uruchomieniu

**🎁 BeatMesch Wrapped**
Podsumowanie słuchania w sezonie od 1 grudnia do 23 stycznia: najczęściej słuchane utwory i artyści, ulubiona godzina, seria dni z muzyką, wiek muzyczny i źródła, z krótkim trailerem na wejściu. Wszystkie dane zostają na Twoim komputerze.

---

## 📥 Instalacja

Pobierz `BeatMesch-Instalator-x.x.x.exe` z [strony wydań](../../releases) i uruchom go. Działa na Windows 10 i 11 (64-bit).

> Instalator nie jest podpisany cyfrowo, więc Windows SmartScreen może pokazać ostrzeżenie. Kliknij **Więcej informacji**, a potem **Uruchom mimo to**.

---

## 🛠️ Budowanie ze źródeł

Wymagania: [Node.js](https://nodejs.org) (LTS) i Windows.

```bash
git clone https://github.com/TWOJ-LOGIN/beatmesch.git
cd beatmesch
npm install
npm start        # uruchomienie w trybie deweloperskim
npm run build    # instalator w folderze dist/
```

---

## 🧱 Technologie

- [Electron](https://www.electronjs.org/) — aplikacja desktopowa
- HTML, CSS i JavaScript — interfejs bez dodatkowych frameworków
- [electron-builder](https://www.electron.build/) — tworzenie instalatora NSIS

---

## ⚠️ Zastrzeżenia

BeatMesch jest projektem niezależnym. Nie jest powiązany z YouTube, Spotify, Deezerem, Audius, Jamendo ani żadnym innym serwisem muzycznym, a nazwy tych serwisów służą wyłącznie do wskazania źródeł. Aplikacja korzysta z publicznie dostępnych interfejsów tych serwisów, więc ich działanie może się zmienić bez zapowiedzi. Stosuj ją zgodnie z regulaminami serwisów i prawem autorskim.

---

## 📄 Licencja

[MIT](LICENSE) © TWOJE-IMIĘ

---

<p align="center">Zrobione z ❤️ i dużą ilością nawrotów do ostatniej wersji.</p>
