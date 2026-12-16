# Ambiente di sviluppo dell'app

Come preparare il Mac per avviare l'app (`mobile/`) come development build sul simulatore iOS e sull'emulatore Android. Scritto a dicembre 2026 con Expo SDK 58 su un Mac **Intel** (Core i5, 16 GB, macOS 26): i problemi segnati con 🟦 riguardano i Mac Intel.

## Strumenti

| Strumento | Come | Verifica |
|---|---|---|
| Xcode ≥ 26.4 | App Store. 🟦 Sui Mac Intel l'App Store propone l'ultimo Xcode compatibile (26.x): va bene se è almeno 26.4 | `xcrun simctl list devices available` |
| Simulatore iOS | Xcode > Settings > Components > iOS > Get | come sopra, deve comparire un iPhone |
| CocoaPods | `brew install cocoapods` | `pod --version` |
| JDK 17 | `brew install --cask zulu@17` | `java -version` |
| Android Studio | installazione Standard; in Settings > Android SDK: SDK Platform, Build-Tools, Android Emulator | `adb version` |

Variabili in fondo a `~/.zshrc`:

```
export JAVA_HOME=/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

Un Terminale già aperto non le vede: lancia `source ~/.zshrc` o apri un Terminale nuovo. Se `emulator` o `adb` danno "command not found" o `spawn emulator ENOENT`, è questo.

🟦 In `~/.zprofile` Homebrew va chiamato da `/usr/local/bin/brew` (Intel), non da `/opt/homebrew/bin/brew` (Apple Silicon).

## Emulatore Android

**Usa Android 15 (API 35), immagine "Google APIs", ABI `x86_64`.**

1. Settings > Languages & Frameworks > Android SDK > SDK Platforms > *Show Package Details* > Android 15.0 (API 35) > **Google APIs Intel x86_64 Atom System Image** > Apply.
2. Device Manager > **+** > Pixel 8 > filtro API **35** > l'immagine appena scaricata > Finish.
3. La prima volta: Device Manager > ⋮ accanto a Pixel 8 > **Wipe Data**.

### Avvio (ogni volta)

Non usare il Play di Android Studio: 🟦 su questo Mac l'emulatore si chiude da solo dopo pochi secondi. Usa il Terminale:

1. Chiudi Android Studio e ogni emulatore aperto. Controlla con `adb devices`: la lista deve essere vuota.
2. Apri un Terminale **nuovo** e lancia:
   ```
   emulator -avd Pixel_8 -no-snapshot-load -gpu swiftshader_indirect
   ```
   Lascia aperto questo Terminale: chiuderlo spegne l'emulatore.
3. Aspetta circa 2 minuti. Se compare "System UI isn't responding", tocca **Wait** (anche 2–3 volte).
4. In un secondo Terminale: `adb devices` deve mostrare `emulator-5554   device` (non `offline`), e `adb shell getprop sys.boot_completed` deve rispondere `1`.
5. Solo ora, da `mobile/`: `npx expo run:android`.

Per spegnerlo: Ctrl+C nel Terminale del punto 2.

Problemi incontrati e soluzione:

| Sintomo | Causa | Soluzione |
|---|---|---|
| 🟦 Schermo nero, `adb devices` resta `offline` per sempre, con Android 37 (anche con Cold Boot e grafica Software) | il kernel di Android 37 si blocca sui processori Intel (`WARNING ... fpu/xstate.c ... get_xsave_addr_user` nel log) | usa Android 35 |
| L'emulatore si riavvia in loop dopo aver cambiato immagine | i dati dell'emulatore sono della vecchia immagine (`keystore2: Failed to open database`) | Device Manager > ⋮ > **Wipe Data**, poi avvio |
| "Medium Phone API 37.0 is already running as process …" | Play premuto due volte | chiudi l'emulatore (■ Stop in Device Manager, o `kill <pid>`) e riavvia una volta |
| "System UI isn't responding" | Mac sovraccarico (es. Homebrew che compila) o primo avvio con grafica software | tocca **Wait** (anche più volte); metti in pausa le compilazioni pesanti |
| 🟦 Avviato da Android Studio o con `emulator -avd Pixel_8`, si chiude da solo dopo pochi secondi e `adb devices` resta `offline` | non chiarita | avvio dal Terminale con `emulator -avd Pixel_8 -no-snapshot-load -gpu swiftshader_indirect` (pronto in ~2 minuti) |

Per vedere dove si blocca l'avvio, accendi l'emulatore dal Terminale con il log del kernel:

```
emulator -avd Pixel_8 -no-snapshot-load -show-kernel
```

## CocoaPods sui Mac Intel 🟦

Homebrew non ha pacchetti già compilati per i Mac Intel: `brew install cocoapods` compila Ruby e LLVM e può richiedere **diverse ore**. Gli avvisi "Your Xcode is outdated" si possono ignorare.

Non va lanciato insieme all'emulatore: il Mac va in sovraccarico. Per metterlo in pausa premi **Ctrl+Z** nel suo Terminale; per riprenderlo scrivi `fg`.

## Avviare l'app

Dalla cartella `mobile/`, con l'emulatore acceso o il simulatore disponibile:

```
npx expo run:android
npx expo run:ios
```

La prima build richiede 15–25 minuti; le successive sono molto più veloci. Le cartelle `ios/` e `android/` vengono generate e non vanno in git.

Comandi utili con l'emulatore acceso:

- `adb shell cmd uimode night yes` / `no`: tema scuro / chiaro;
- l'ingranaggio in alto a destra nell'app apre il menu sviluppatore (`expo-dev-client`).
