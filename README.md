# Tayron + Henrike ❤️

Eine romantische, responsive Erinnerungswebsite mit zwei Bereichen: **Unsere Beziehung** und **Unsere schönen Momente**.

## Enthalten

- Bordeaux-/Kirschrot-Design, dezente Animationen und mobile Navigation
- Beziehungszähler ab **04.12.2026, 00:00 Uhr** mit Jahren, Monaten, Wochen, Tagen, Stunden, Minuten und Sekunden
- Private Fotogalerie mit Mehrfach-Upload und vergrößerter Bildansicht
- Supabase Auth (E-Mail-Anmeldelink), Database und privater Storage-Bucket
- Keine geheimen Service-Role-Schlüssel im Browser

## 1. Supabase vorbereiten

1. Erstelle ein Supabase-Projekt.
2. Öffne **SQL Editor** und führe den Inhalt von `supabase-setup.sql` aus.
3. Öffne **Authentication → URL Configuration** und trage deine Website-Adresse unter Site URL und Redirect URLs ein. Für GitHub Pages ist das z. B. `https://DEIN-NAME.github.io/tayron-henrike/`.
4. Öffne `supabaseClient.js` und ersetze:
   - `https://DEIN-PROJEKT.supabase.co` durch deine Project URL
   - `DEIN_SUPABASE_PUBLISHABLE_KEY` durch den Publishable Key (oder den alten anon public key)
5. Unter **Authentication → Providers → Email** muss Email aktiviert sein. Die Benutzer müssen sich mit einer erlaubten E-Mail-Adresse anmelden können.

> Wichtig: Verwende niemals den `service_role`-Key im Frontend. Der Bucket ist privat; die App zeigt Bilder über zeitlich begrenzte Signed URLs.

## 2. Website veröffentlichen (GitHub Pages)

1. Öffne **Settings → Pages** im Repository.
2. Wähle bei **Build and deployment** die Option **Deploy from a branch**.
3. Wähle Branch `main` und Ordner `/ (root)`, dann **Save**.
4. Warte, bis GitHub Pages die Website veröffentlicht hat.
5. Ergänze die angezeigte Pages-Adresse in Supabase unter den Redirect URLs.

Die Website ist eine statische Seite und benötigt keinen Build-Schritt.

## 3. Dateien

- `index.html` – Seitenstruktur und Inhalte
- `styles.css` – responsives Design und Animationen
- `app.js` – Zähler, Anmeldung, Upload und Galerie
- `supabaseClient.js` – öffentliche Supabase-Konfiguration
- `supabase-setup.sql` – Tabellen, privater Bucket und RLS-Regeln

## Hinweis zum privaten Zugriff

Die Galerie ist absichtlich nicht öffentlich. Nur angemeldete Supabase-Benutzer sehen und laden Bilder hoch. Wenn ihr beide Zugang haben möchtet, legt in Supabase Auth zwei Benutzer mit euren E-Mail-Adressen an bzw. aktiviert den E-Mail-Anmeldelink für beide.