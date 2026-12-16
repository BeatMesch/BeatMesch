[README (1).md](https://github.com/user-attachments/files/36439097/README.1.md)

<h1 align="center">BeatMesch</h1>

<p align="center">
  <b>Słuchaj muzyki po swojemu.</b><br>
  Odtwarzacz dla Windows z wyszukiwaniem w wielu serwisach, płynnym przechodzeniem między utworami,
  automatycznym DJ-em i podsumowaniem roku.
</p>

<p align="center">
  <img src="screenshot-home.png" alt="Ekran główny BeatMesch" width="800">
</p>

---

## ✨ Co potrafi

**🔎 Wyszukiwanie w jednym miejscu**
Szukaj utworów i artystów albo wklej link ze Spotify lub Deezera. Wyniki pochodzą z wielu źródeł: Deezer, iTunes, Audius, Jamendo i YouTube Music (SoundCloud po dodaniu kluczy). Najlepszy wynik jest przygotowywany w tle, więc po kliknięciu zaczyna grać szybciej. Wykonawca dostaje własną kartę z profilem.

**🎧 Odtwarzanie bez zgrzytów**
- Następny utwór ładuje się w tle (bufor), więc przejście jest szybkie i bez ciszy.
- Reklamy w YouTube Music są wyciszane i przewijane do końca.
- Opcja „Pomiń koniec utworu” przechodzi do następnego, zanim się skończy.
- Tytuły są czyszczone z nawiasów, np. `(Official Video)`. Opcję można wyłączyć w ustawieniach.
- Komunikat o braku internetu pojawia się na dole i znika po przywróceniu połączenia.

**🎛️ BMesch DJ**
Automatyczny DJ, który sam dobiera i odtwarza utwory:
- **Stworzony dla ciebie:** gra utwory, których słuchasz, częściej te, które puszczasz najczęściej i polubione. Pomijanych wykonawców dostaje mniej. Gdy pomysły się kończą, dobiera podobnych wykonawców.
- **Polskie hity i przeboje:** polski pop, rap i disco polo, z listą wykonawców do wyboru. Utwory radiowe stanowią około 8% wyborów. Utwory, których nie ma na YouTube Music, są pomijane.

**📂 Biblioteka**
Polubione utwory, historia odsłuchów, własne playlisty i importowanie playlist ze Spotify i Deezera.

**🎁 BeatMesch Wrapped**
Podsumowanie słuchania w sezonie od 1 grudnia do 23 stycznia: najczęściej słuchane utwory i artyści, ulubiona godzina, seria dni z muzyką, wiek muzyczny i źródła. Zaczyna się krótkim trailerem. Wszystkie dane zostają na Twoim komputerze.

**🎉 Okazje**
Playlisty na święta i sylwestra. Sylwestrowa okazja pojawia się 31 grudnia i zawiera polskie hity oraz utwory, których już słuchałeś.

**💬 Discord**
Status „Gra w BeatMesch” na Twoim profilu Discorda, z tytułem, wykonawcą i paskiem postępu. Wszystko można wyłączyć w ustawieniach. Po połączeniu w pasku bocznym pojawia się avatar konta.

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

Pobierz `BeatMesch-Instalator-x.x.x.exe` z [strony wydań](../../releases) i uruchom go. Działa na Windows 10 i 11 (64-bit). Instalator pyta o język i o skrót na pulpicie.

> Instalator nie jest podpisany cyfrowo, więc Windows SmartScreen może pokazać ostrzeżenie. Kliknij **Więcej informacji**, a potem **Uruchom mimo to**.

---

## 🛠️ Budowanie ze źródeł

Wymagania: [Node.js](https://nodejs.org) (LTS) i Windows.


**Discord:** aby status działał u innych, zarejestruj aplikację na [portalu deweloperskim Discorda](https://discord.com/developers/applications) i wpisz jej ID do stałej `DISCORD_CLIENT_ID` w `main.js`. Bez ID aplikacja działa normalnie, tylko bez statusu.

---

## 🧱 Technologie

- [Electron](https://www.electronjs.org/): aplikacja desktopowa
- HTML, CSS i JavaScript: interfejs bez dodatkowych frameworków
- [discord-rpc](https://github.com/discordjs/RPC): status na Discordzie
- [electron-builder](https://www.electron.build/): tworzenie instalatora NSIS

---

## ⚠️ Zastrzeżenia

BeatMesch jest projektem niezależnym. Nie jest powiązany z YouTube, Spotify, Deezerem, Audius, Jamendo, Discordem ani żadnym innym serwisem muzycznym. Nazwy tych serwisów służą wyłącznie do wskazania źródeł. Aplikacja korzysta z publicznie dostępnych interfejsów tych serwisów, więc ich działanie może się zmienić bez zapowiedzi. Stosuj ją zgodnie z regulaminami serwisów i prawem autorskim.

---

## 📄 Licencja

[MIT](LICENSE) © TWOJE-IMIĘ
