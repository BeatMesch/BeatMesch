<h1 align="center">BeatMesch</h1>

<p align="center">
  <b>Słuchaj muzyki po swojemu.</b><br>
  Odtwarzacz dla Windows z wyszukiwaniem w wielu serwisach, płynnym przechodzeniem między utworami,
  automatycznym DJ-em, tekstami piosenek i podsumowaniem roku.
</p>

<p align="center">
  <a href="https://github.com/BeatMesch/BeatMesch/releases/download/1.2.0/BeatMesch-Instalator-1.2.0.exe"><b>⬇️ Pobierz instalator (wersja 1.2.0)</b></a>
  ·
  <a href="https://github.com/BeatMesch/BeatMesch/releases">Wszystkie wydania</a>
</p>

<p align="center">
  <img src="screenshot-home.png" alt="Ekran główny BeatMesch" width="800">
</p>

---

## ✨ Co potrafi

**🔎 Wyszukiwanie w jednym miejscu**
Szukaj utworów i artystów albo wklej link ze Spotify lub Deezera. Wyniki pochodzą z wielu źródeł: Deezer, iTunes, Audius, Jamendo i YouTube Music (SoundCloud po dodaniu kluczy). Najlepszy wynik jest przygotowywany w tle, więc po kliknięciu zaczyna grać szybciej. Wykonawca dostaje własną kartę z profilem i biografią z Wikipedii. Domyślnie pokazywane są tylko oryginały — remiksy, karaoke i inne wersje można włączyć w ustawieniach, a przy utworze da się też ręcznie zmienić źródło, gdyby dopasowanie było nietrafione.

**🎧 Odtwarzanie bez zgrzytów**
- Następny utwór ładuje się w tle (bufor), więc przejście jest szybkie i bez ciszy.
- Reklamy w YouTube Music są blokowane, a te, które się przedostaną, wyciszane i przewijane do końca.
- Opcja „Pomiń koniec utworu” przechodzi do następnego, zanim się skończy.
- Tytuły są czyszczone z nawiasów, np. `(Official Video)`. Opcję można wyłączyć w ustawieniach.
- Komunikat o braku internetu pojawia się na dole i znika po przywróceniu połączenia.

**🏝️ Wyspa odtwarzania**
Mały, pływający mini-odtwarzacz, który zostaje nad innymi oknami: okładka, tytuł, wykonawca, pasek postępu i sterowanie (poprzedni/następny, losowanie, powtarzanie, polubienie, głośność). Pojawia się sama, gdy okno BeatMesch jest zminimalizowane podczas odtwarzania, a skrót **Ctrl+Alt+M** pokazuje ją lub chowa w każdej chwili. Wszystko da się ustawić w zakładce „Wyspa” w ustawieniach.

**🎤 Teksty piosenek i pełny ekran**
Synchronizowany tekst utworu podświetla bieżącą linijkę jak w karaoke, z możliwością ręcznej korekty synchronizacji. Tryb pełnoekranowy pokazuje okładkę i tekst na całym ekranie.

**📻 Radio internetowe**
Stacje radiowe na żywo prosto w aplikacji, m.in. VOX FM, Radio Eska, RMF FM i Radio ZET.

**🎛️ BMesch DJ**
Automatyczny DJ, który sam dobiera i odtwarza utwory:
- **Stworzony dla ciebie:** gra utwory, których słuchasz, częściej te, które puszczasz najczęściej i polubione. Pomijanych wykonawców dostaje mniej. Gdy pomysły się kończą, dobiera podobnych wykonawców.
- **Polskie hity i przeboje:** polski pop, rap i disco polo, z listą wykonawców do wyboru. Utwory radiowe stanowią około 8% wyborów. Utwory, których nie ma na YouTube Music, są pomijane.

**✦ Twoje Mixy**
Playlisty układane automatycznie na podstawie tego, czego słuchasz — osobny mix dla ulubionych wykonawców i propozycje dopasowane do Twojego gustu.

**📂 Biblioteka**
Polubione utwory, historia odsłuchów, własne playlisty (z przeciąganiem utworów, aby zmienić kolejność) i importowanie playlist ze Spotify i Deezera.

**🎁 BeatMesch Wrapped**
Podsumowanie słuchania w sezonie od 1 grudnia do 23 stycznia: najczęściej słuchane utwory i artyści, ulubiona godzina i dzień tygodnia, seria dni z muzyką, wiek muzyczny i źródła. Zaczyna się krótkim trailerem. Wszystkie dane zostają na Twoim komputerze.

**🎉 Okazje**
Playlisty na święta i sylwestra, m.in. „Świąteczny klimat” i „Klasyki na Boże Narodzenie”. Sylwestrowa okazja pojawia się 31 grudnia i zawiera polskie hity oraz utwory, których już słuchałeś.

**💬 Discord**
Status „Gra w BeatMesch” na Twoim profilu Discorda, z tytułem, wykonawcą i paskiem postępu. Wszystko można wyłączyć w ustawieniach. Po połączeniu w pasku bocznym pojawia się avatar konta, a kliknięcie go otwiera panel Discorda.

**🎨 Personalizacja**
- Kolor akcentu (siedem gotowych kolorów albo własny)
- Tło dopasowujące się do okładki grającego utworu, które można wyłączyć
- Intensywność poświaty tła
- Skala interfejsu (80–120%)
- Domyślna głośność po uruchomieniu
- Normalizacja głośności (eksperymentalna, nie działa dla YouTube Music)

**🌍 Języki**
Osiem języków: polski, angielski, niemiecki, francuski, hiszpański, włoski, rosyjski i ukraiński. Wybór w ustawieniach zmienia menu, wyszukiwanie i ustawienia. Instalator również pyta o język.

---

## 📥 Instalacja

Pobierz `BeatMesch-Instalator-1.2.0.exe` ze [strony wydań](https://github.com/BeatMesch/BeatMesch/releases) i uruchom go. Działa na Windows 10 i 11 (64-bit). Instalator pyta o język, folder instalacji i o skrót na pulpicie.

> Instalator nie jest podpisany cyfrowo, więc Windows SmartScreen może pokazać ostrzeżenie. Kliknij **Więcej informacji**, a potem **Uruchom mimo to**.

---

## 🛠️ Budowanie ze źródeł

Wymagania: [Node.js](https://nodejs.org) (LTS) i Windows.

```bash
npm install   # zależności
npm start     # uruchomienie aplikacji
npm run build # instalator NSIS w folderze dist/
```

**Discord:** aby status działał u innych, zarejestruj aplikację na [portalu deweloperskim Discorda](https://discord.com/developers/applications) i wpisz jej ID do stałej `DISCORD_CLIENT_ID` w `main.js`. Bez ID aplikacja działa normalnie, tylko bez statusu.

---

## 🧱 Technologie

- [Electron](https://www.electronjs.org/): aplikacja desktopowa
- HTML, CSS i JavaScript: interfejs bez dodatkowych frameworków
- [discord-rpc](https://github.com/discordjs/RPC): status na Discordzie
- [@ghostery/adblocker-electron](https://github.com/ghostery/adblocker): blokowanie reklam
- [electron-builder](https://www.electron.build/): tworzenie instalatora NSIS

---

## ⚠️ Zastrzeżenia

BeatMesch jest projektem niezależnym. Nie jest powiązany z YouTube, Spotify, Deezerem, Audius, Jamendo, Discordem ani żadnym innym serwisem muzycznym. Nazwy tych serwisów służą wyłącznie do wskazania źródeł. Aplikacja korzysta z publicznie dostępnych interfejsów tych serwisów, więc ich działanie może się zmienić bez zapowiedzi. Stosuj ją zgodnie z regulaminami serwisów i prawem autorskim.

---

## 📄 Licencja

[MIT](LICENSE) © BeatMesch
