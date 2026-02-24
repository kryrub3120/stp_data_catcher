# STP Data Collector - Prototyp v1.0

**System zbierania danych dla projektu Sportpredictor**

---

## 📋 Opis projektu

STP Data Collector to aplikacja webowa przeznaczona do zbierania i organizacji danych zawodników w ramach projektu badawczego **SPORTPREDICTOR-STP** (POIR.01.03.01-00-0083/V.DV.001-02.00/22).

### Główne funkcje:
- ✅ Zbieranie 109 parametrów zawodnika (antropometryczne, motoryczne, skład ciała)
- ✅ Automatyczne parsowanie raportów PDF z InBody 270
- ✅ Auto-obliczenia wartości pochodnych (średnie, najlepsze wyniki, wskaźniki)
- ✅ Przechowywanie danych offline (localStorage)
- ✅ Eksport danych do JSON i CSV
- ✅ Zarządzanie bazą zawodników (edycja, usuwanie)

---

## 🚀 Uruchomienie

### Opcja A: Bezpośrednie otwarcie (najszybsze)
1. Otwórz plik `index.html` w przeglądarce (Chrome, Firefox, Safari, Edge)
2. Gotowe! Aplikacja działa offline.

### Opcja B: Lokalny serwer HTTP (zalecane dla pełnej funkcjonalności PDF)

**Python 3:**
```bash
python3 -m http.server 8000
```
Następnie otwórz: `http://localhost:8000`

**Node.js (npx):**
```bash
npx http-server
```
Następnie otwórz: `http://localhost:8080`

---

## 📊 Struktura danych

### 1. Dane identyfikacyjne (9 pól)
- ID badanego
- Rocznik (rok urodzenia)
- Grupa (szkoła i klasa)
- Płeć
- Data/czas testu
- Data urodzenia
- Miesiąc/kwartał/połowa roku urodzenia (auto-obliczane)

### 2. Parametry antropometryczne (8 pól)
- Masa ciała
- Wysokość ciała (2 pomiary + średnia auto)
- Wysokość ławki
- Wysokość siedząca (2 pomiary + średnia auto)

### 3. Testy skocznościowe - SJ (7 pól)
- SJ_1, SJ_2, SJ_3, SJ_4 (opcjonalnie)
- BEST SJ (auto)
- SJ_AVG (auto)
- SJ_PPO (Peak Power Output)

### 4. Testy skocznościowe - CMJ (8 pól)
- CMJ_1, CMJ_2, CMJ_3, CMJ_4 (opcjonalnie)
- BEST CMJ (auto)
- CMJ_avg (auto)
- CMJ_PPO
- CMJ/SJ ratio (auto)

### 5. Testy szybkościowe - Sprint (9 pól)
- SPLIT 0-5m, 5-10m, 10-15m, 15-20m, 20-25m, 25-30m
- BEST 30M
- BEST 5m PPO, BEST 30m PPO

### 6. Test CODAT (3 pola)
- CODAT_1, CODAT_2
- BEST CODAT (auto - minimum)

### 7. Dane InBody 270 (27+ pól)
**Podstawowe:**
- Body Mass, Total Body Water, Protein, Minerals
- Body Fat Mass, Lean Body Mass, Skeletal Muscle Mass
- BMI, Percent Body Fat, Waist-Hip Ratio
- Basal Metabolic Rate, InBody Score

**Segmental Lean Analysis (5 pól):**
- Right Arm (RA), Left Arm (LA), Trunk (TR), Right Leg (RL), Left Leg (LL)

**Segmental Fat Analysis (5 pól):**
- Right Arm (RA), Left Arm (LA), Trunk (TR), Right Leg (RL), Left Leg (LL)

---

## 📄 Upload PDF InBody 270

### Jak to działa:
1. Kliknij przycisk "📤 Wybierz plik PDF InBody 270"
2. Wybierz raport PDF z urządzenia InBody 270
3. Aplikacja automatycznie wyciągnie dane i wypełni formularz
4. Sprawdź wyciągnięte wartości i skoryguj jeśli potrzeba
5. Zapisz dane zawodnika

### Ważne informacje:
- Parser obsługuje standardowe raporty z InBody 270
- Jeśli plik ma inny format, dane mogą być niepoprawnie rozpoznane
- W prototypie: jeśli parser nie znajdzie danych, wstawi przykładowe wartości testowe
- Dla p produkcji: parser wymaga dostosowania do rzeczywistych PDF-ów

---

## 💾 Zarządzanie danymi

### Zapis zawodnika
1. Wypełnij formularz (minimum: ID badanego)
2. Kliknij "💾 Zapisz zawodnika"
3. Dane zapisują się lokalnie w przeglądarce (localStorage)

### Edycja zawodnika
1. W sekcji "Lista zawodników" kliknij "✏️ Edytuj"
2. Dane wczytają się do formularza
3. Wprowadź zmiany
4. Kliknij "💾 Zapisz zawodnika"

### Eksport danych
**JSON:**
- Kliknij "📥 Eksportuj dane" → wybierz OK
- Pobiera plik: `STP_Players_Export_YYYY-MM-DD_Xrecords.json`
- Format zgodny z ponownym importem

**CSV:**
- Kliknij "📥 Eksportuj dane" → wybierz Anuluj
- Pobiera plik: `STP_Players_Export_YYYY-MM-DD_Xrecords.csv`
- Kompatybilny z Excel, SPSS, R, Python

### Czyszczenie bazy
⚠️ **UWAGA:** To usuwa WSZYSTKIE dane bez możliwości odzyskania!
- Kliknij "🗑️ Wyczyść bazę danych"
- Potwierdź dwukrotnie

---

## 🛠️ Technologie

- **HTML5** - struktura aplikacji
- **CSS3** - ciemny motyw, responsywny design
- **JavaScript (ES6+)** - logika aplikacji
- **pdf.js (Mozilla)** - parsowanie PDF
- **localStorage API** - przechowywanie danych offline

### Brak zależności backendowych:
✅ Działa offline (po pierwszym załadowaniu)  
✅ Żadne dane nie są wysyłane do serwera  
✅ Wszystkie obliczenia wykonywane lokalnie  

---

## 📁 Struktura plików

```
prototyp-STP-collector/
├── index.html              # Główny plik aplikacji
├── styles.css              # Stylizacja (ciemny motyw, accordion)
├── app.js                  # Logika główna (formularz, akcje)
├── inbody-parser.js        # Parser PDF InBody 270
├── data-manager.js         # Zarządzanie localStorage
├── README.md               # Ten plik
└── JAK_URUCHOMIC.txt       # Instrukcja uruchomienia
```

---

## 🔧 Wymagania systemowe

**Minimalne:**
- System: Windows 7+, macOS 10.12+, Linux (dowolna dystrybucja)
- Przeglądarka: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- RAM: 2 GB
- Rozdzielczość: 1024x768

**Zalecane:**
- System: Windows 10/11, macOS 12+, Ubuntu 20.04+
- Przeglądarka: Najnowsza wersja Chrome/Firefox/Safari/Edge
- RAM: 4 GB+
- Rozdzielczość: 1920x1080 (Full HD)

---

## 🐛 Rozwiązywanie problemów

### Problemy z upload PDF:
- **Błąd parsowania:** Sprawdź czy plik rzeczywiście pochodzi z InBody 270
- **Brak wyciągniętych danych:** W prototypie zostanie wstawiony przykładowy zestaw danych (testowy)
- **PDF nie ładuje się:** Użyj lokalnego serwera HTTP zamiast bezpośredniego otwarcia HTML

### Problemy z zapisem danych:
- **"Proszę podać ID badanego":** Pole ID badanego jest wymagane
- **Dane znikają po zamknięciu przeglądarki:** Sprawdź czy localStorage nie jest zablokowany w ustawieniach przeglądarki
- **Brak miejsca na dane:** localStorage ma limit ~5-10MB - wyeksportuj dane i wyczyść bazę

### Inne:
- **Formularz nie reaguje:** Odśwież stronę (F5 / Cmd+R)
- **Auto-obliczenia nie działają:** Wprowadź wartości ponownie
- **Accordion się nie rozwija:** Sprawdź konsolę przeglądarki (F12) - mogą być błędy JS

---

## 📞 Wsparcie

**Sportpredictor Sp. z o.o.**  
Projekt B+R: SPORTPREDICTOR-STP  
Nr Umowy: POIR.01.03.01-00-0083/V.DV.001-02.00/22

📧 Email: biuro@sportpredictors.com  
📱 Tel: 697 319 807

---

## 📝 Licencja i prawa autorskie

© 2022 Sportpredictor Sp. z o.o.  
Wszelkie prawa zastrzeżone.

Prototyp demonstracyjny - wersja 1.0  
Data wydania: 24 lutego 2022

---

## 🔄 Historia wersji

### v1.0 (28.12.2022)
- ✨ Pierwsza wersja prototypu
- ✅ Formularz 109 zmiennych
- ✅ Parser PDF InBody 270
- ✅ Auto-kalkulacje wartości pochodnych
- ✅ localStorage database
- ✅ Eksport JSON/CSV
- ✅ Zarządzanie listą zawodników

---

## 🚧 Rozwój (roadmap dla wersji 2.0)

- [ ] Import z CSV/Excel
- [ ] Wyszukiwanie i filtrowanie zawodników
- [ ] Statystyki i wykresy
- [ ] Eksport do PDF (raport zawodnika)
- [ ] Backup/restore bazy danych
- [ ] Synchronizacja przez cloud (opcjonalnie)
- [ ] Wspólna baza dla wielu użytkowników
- [ ] Integracja z systemem predykcji STP

---

**Dziękujemy za korzystanie z STP Data Collector!** ⚽📊
