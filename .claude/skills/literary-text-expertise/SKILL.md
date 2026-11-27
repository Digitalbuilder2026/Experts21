---
name: literary-text-expertise
description: "Expert knowledge of War and Peace (Maude translation): characters and aliases, Book and Epilogue structure, translation quirks, spoiler boundaries. Use for character lists, alias tables, literary accuracy checks or spoiler decisions."
---

# Literary text expertise: *War and Peace*

## Structure (in `pg2600.txt`)
- 15 Books + First Epilogue + Second Epilogue; 365 `CHAPTER` headings, numbered again inside each Book.
- Book years: Books 1–3 (1805), Books 4–5 (1806–07), Books 6–8 (1808–11), Books 9–15 (1812–13), Epilogues (1813–20 and essay).
- The Second Epilogue is a philosophical essay on history. Treat it separately: there are few character interactions, and its tone differs.

## Main characters and common aliases (seed for `pipeline/aliases.yaml`)
- **Pierre**: Pierre, Bezúkhov, Count Bezúkhov, Peter, Pyótr Kirílovich
- **Prince Andrew**: Prince Andrew, Andrew, Bolkónski (ambiguous: also his father and sister), Andréy
- **Natásha**: Natásha, Natalie, Natálya Ilyínichna, Countess Rostóva (after marriage: Countess Bezúkhova)
- **Princess Mary**: Princess Mary, Márya, Mary Bolkónskaya
- **Nicholas Rostóv**: Nicholas, Nikolenka, Rostóv (ambiguous: the family)
- **Old Prince Bolkónski**: the old prince, Nikolái Andréevich
- **Sónya, Pétya, Count Ilyá Rostóv, Countess Rostóva, Véra**
- **Hélène Kurágina, Anatole, Prince Vasíli, Hippolyte**
- **Dólokhov, Denísov, Borís Drubetskóy, Anna Mikháylovna, Anna Pávlovna Schérer, Julie Karágina**
- **Historical figures:** Napoleon (Bonaparte), Kutúzov, Emperor Alexander, Bagratión, Speránski, Rostopchín, Murat
- **Platón Karatáev, Tíkhon Shcherbáty, Lavrúshka**

## Disambiguation rules
"Bolkónski", "Rostóv", "the count" and "the princess" all depend on context. Resolve them by nearest preceding explicit name in the same paragraph; otherwise leave them unresolved. Don't guess.

## Translation notes
Stress accents mark pronunciation and are not in the Russian. The Maudes anglicize some names (Andrew, Mary, Peter). French passages are mostly translated.

## Spoilers
Major spoilers: Prince Andrew's death (Book 12), Pétya's death (Book 14), Natásha and Pierre's marriage (First Epilogue), Hélène's death, the Anatole affair (Book 8).
Spoiler-safe mode shows only data up to the Book the user selects.
