# Desktop Packaging Report

Date: 2026-12-04
Host: Windows (win32), repository at `C:\Users\rjian\Desktop\RandPhyQuGeA`
Tauri CLI: 2.13.0, application version 0.1.0

No application source, `package.json`, `tauri.conf.json`, `Cargo.toml`, tests, or existing docs were modified. Only generated build output (`dist/`, `src-tauri/target/`) and this report were written. Linux builds ran from a copy at `/tmp/buildsrc` inside WSL, not from the repository.

## Produced artifacts

| Platform | Artifact | Size (bytes) | SHA-256 | Location |
|---|---|---|---:|---|
| Windows x64 | NSIS installer | 4,315,705 | `A4567765D75BB9E5658E9E0E40A69C90DEB457C8D7C2B34DEA88ED38EA56781B` | `src-tauri\target\release\bundle\nsis\RandPhyQuGeA_0.1.0_x64-setup.exe` |
| Windows x64 | MSI installer | 4,816,896 | `29E5E026C0FBEAE4A252D74A4D4A0E442649D533CD1FD39956D4251BB3E5D25C` | `src-tauri\target\release\bundle\msi\RandPhyQuGeA_0.1.0_x64_en-US.msi` |
| Linux amd64 (WSL) | Debian package | 4,733,378 | `C8DB65C5CEC008FC0459EC1B43165E5986FE2E40F7688A16203D2CA1395C2ACD` | `/tmp/buildsrc/src-tauri/target/release/bundle/deb/RandPhyQuGeA_0.1.0_amd64.deb` |
| Windows x64 | Release executable | 6,375,936 | not recorded | `src-tauri\target\release\randphyqugea.exe` |

Copies of all three installers are kept outside the repository at:

`C:\Users\rjian\AppData\Local\Temp\randphyqugea-artifacts\`

The release executable size changes after Tauri patches the binary with each bundle type; the current file was last patched for NSIS.

## Windows MSI

### Attempt 1

```
pnpm tauri build --bundles msi
```

Result: failed. Frontend build and Rust release build succeeded (`Finished release profile in 2m 05s`). Bundling stopped at the WiX fetch:

```
Info Verifying wix package
Downloading https://github.com/wixtoolset/wix3/releases/download/wix3141rtm/wix314-binaries.zip
failed to bundle project: `timeout: global`
Error failed to bundle project: `timeout: global`
```

The host cannot reach GitHub: `curl.exe -L https://github.com/...` failed with `curl: (28) Failed to connect ... after 21057 ms`. A prior session's MSI attempt had failed at the same download step with `io: Peer disconnected`.

### Host cache workaround

Tauri CLI 2.13 expects its WiX cache at `%LOCALAPPDATA%\tauri\WixTools-3.14.1`, but this host already had a complete WiX 3.14.1 toolset at `%LOCALAPPDATA%\tauri\WixTools314` (candle.exe product version 3.14.1.8722). The existing directory was copied to the expected name:

```
Copy-Item "$env:LOCALAPPDATA\tauri\WixTools314" "$env:LOCALAPPDATA\tauri\WixTools-3.14.1" -Recurse -Force
```

No repository file was changed; this is a host tool cache only.

### Attempt 2

```
pnpm tauri build --bundles msi
```

Result: success (`Finished release profile in 3m 24s`; `candle` and `light` both ran).

```
Finished 1 bundle at:
  C:\Users\rjian\Desktop\RandPhyQuGeA\src-tauri\target\release\bundle\msi\RandPhyQuGeA_0.1.0_x64_en-US.msi (4.59 MiB)
```

MSI metadata verified through the Windows Installer COM API: ProductName `RandPhyQuGeA`, ProductVersion `0.1.0`, Manufacturer `randphyqugea`, UpgradeCode `{95D702E7-7910-5C40-A927-3F18BC6E2B9C}`.

Tauri also warns that the identifier `org.randphyqugea.app` ends with `.app`, which is discouraged for macOS bundles. It does not affect the Windows MSI.

### NSIS rebuild

After the MSI build, only the MSI remained under `bundle\`, so NSIS was rebuilt and re-verified in this session:

```
pnpm tauri build --bundles nsis
```

Result: success (`Finished release profile in 1m 40s`; `makensis` ran).

```
Finished 1 bundle at:
  ...\src-tauri\target\release\bundle\nsis\RandPhyQuGeA_0.1.0_x64-setup.exe (4.12 MiB)
```

Both installers are unsigned: `Get-AuthenticodeSignature` reports `NotSigned` for the MSI and the NSIS setup executable. Windows SmartScreen will warn until they are signed with a trusted code-signing certificate.

## Linux (WSL)

Environment checks:

```
wsl --status   -> Ubuntu, WSL version 2, default WSL2
wsl -l -v      -> Ubuntu  Stopped  2
docker version -> "docker" is not recognized (Docker not installed)
```

WSL2 Ubuntu 24.04.3 is usable. The distro was started on demand and already contained the complete Tauri Linux toolchain: Rust 1.99.1, Node v24.22.1, `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `librsvg2-dev`, `libayatana-appindicator3-dev`, `patchelf`, `build-essential`, 945 GB free.

Build method:

1. Copy the source tree without Windows-specific build state:
   `rsync -a --exclude node_modules --exclude dist --exclude src-tauri/target --exclude src-tauri/gen /mnt/c/Users/rjian/Desktop/RandPhyQuGeA/ /tmp/buildsrc/`
2. Install pnpm 12.26.0 via corepack into `~/.local/bin`, then `pnpm install --frozen-lockfile` (445 packages).
3. `pnpm tauri build --bundles deb,appimage`

Result:

```
Finished `release` profile [optimized] target(s) in 17m 07s
Bundling RandPhyQuGeA_0.1.0_amd64.deb
  (/tmp/buildsrc/src-tauri/target/release/bundle/deb/RandPhyQuGeA_0.1.0_amd64.deb)
```

The `.deb` was validated:

- Package `rand-phy-qu-ge-a`, version `0.1.0`, architecture `amd64`, installed size 6,880 KiB.
- Depends: `libwebkit2gtk-4.1-0, libgtk-3-0`.
- Contents include `/usr/bin/randphyqugea` and `/usr/share/applications/RandPhyQuGeA.desktop`.
- `ldd` on the packaged binary reports no missing libraries.
- The GUI was not launched because WSL has no display server; this validates linkage, not runtime rendering.

AppImage did not build:

- Attempt 1 failed while downloading `linuxdeploy-x86_64.AppImage` from GitHub: `failed to bundle project: io: Peer disconnected`.
- Attempt 2 downloaded `AppRun-x86_64` (31,552 bytes) but then stalled for over 8 minutes on the linuxdeploy download; the process was terminated manually.
- GitHub is unreachable from WSL as well: `curl` to the WiX release URL timed out after 20 seconds.

No AppImage was produced, and no repository configuration was changed to work around it. Linux RPM was not attempted.

## macOS

Not built, and not possible on this host. Tauri macOS bundles (`.app`, `.dmg`) require a macOS host with Xcode command-line tools and the macOS SDK; Apple does not license the SDK for cross-compilation from Windows, and Tauri's bundler invokes macOS-only tooling (`codesign`, `hdiutil`, `xcrun`). Distribution also requires an Apple Developer ID certificate for signing and Apple's notary service for notarization. None of that is present on this Windows host, so no macOS artifact is claimed.

## Remaining gaps

- macOS `.app` / `.dmg`: blocked by the absence of a macOS/Xcode host and Apple signing identities.
- Linux AppImage: blocked by GitHub download failures for linuxdeploy (network reachability, not a source or config defect).
- Linux RPM and Windows ARM64: not attempted.
- All produced installers are unsigned. Windows builds will trigger SmartScreen; the Linux `.deb` has no repository signature. macOS would additionally require notarization.
- The Linux package was built from an ephemeral `/tmp` copy. A reproducible Linux build needs the same copy/install steps on a Linux CI runner.
