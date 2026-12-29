# Changelog

## [0.3.0](https://github.com/marcmarine/alfonsina/compare/alfonsina-v0.2.0...alfonsina-v0.3.0) (2026-12-29)


### ⚠ BREAKING CHANGES

* **core:** A date range whose end has no time now includes that whole day.

### Features

* Add typed details to warnings ([1123ca5](https://github.com/marcmarine/alfonsina/commit/1123ca576024be5950f1e42a41d8920767da108b))
* **core:** Add time.toDateRange ([8e5f2eb](https://github.com/marcmarine/alfonsina/commit/8e5f2eb3bb736cee8627207e1a83c0afdfa89b5f))
* **core:** Include the end day in date ranges ([ee63c32](https://github.com/marcmarine/alfonsina/commit/ee63c328b8c58a22baab4d5cd1b4ba004a3c29c2))
* Export the lists of names ([f7f3f33](https://github.com/marcmarine/alfonsina/commit/f7f3f33f891650675d929da571916a643b18d4fb))


### Bug Fixes

* **astrology:** Correct the Moon range at sunrise ([e4e6218](https://github.com/marcmarine/alfonsina/commit/e4e6218940d57cf161b50c8f4ededc90d51cb02b))
* **core:** Warn about ΔT only a year past the data ([6ccb5e8](https://github.com/marcmarine/alfonsina/commit/6ccb5e8d0e65326e87693864db5e6771cdedf252))
* **engines:** Cover whole UTC days at the limits ([5749c18](https://github.com/marcmarine/alfonsina/commit/5749c189c77ee27f13874a0ec58196fc52986951))

## [0.2.0](https://github.com/marcmarine/alfonsina/compare/alfonsina-v0.1.0...alfonsina-v0.2.0) (2026-12-06)


### ⚠ BREAKING CHANGES

* **core:** AspectName and ASPECT_NAMES now include the six minor aspects.

### Features

* **astrology:** Add orbs per point ([e53e4d0](https://github.com/marcmarine/alfonsina/commit/e53e4d079f3b0fa90131c4c1deca536fb51f3802))
* **astrology:** Export houses and angles ([d3a5a44](https://github.com/marcmarine/alfonsina/commit/d3a5a44e1b3617cdb44f4c1573e31f7b04de8e23))
* **core:** Add minor aspects ([c3e6bdf](https://github.com/marcmarine/alfonsina/commit/c3e6bdf80b41553a0c5174060c21db8dee76f9f4))

## 0.1.0 (2026-11-24)


### Features

* **api:** Add Alfonsina.create with range loading ([03a03a4](https://github.com/marcmarine/alfonsina/commit/03a03a47de1b19aa73e1486e8ea8af9128823614))
* **api:** Add chart with houses, aspects and meta ([7a7815a](https://github.com/marcmarine/alfonsina/commit/7a7815ae40a013ce9f8a93d9560c6a8cde290fe1))
* **api:** Add sunrise chart for unknown birth time ([5c3ea8b](https://github.com/marcmarine/alfonsina/commit/5c3ea8ba1ec42e1eb94d49c452c3b0b6c7efc546))
* **astrology:** Add angles and houses ([c087b55](https://github.com/marcmarine/alfonsina/commit/c087b5570fdf0cf356f03101ee3824ef1710312d))
* **astrology:** Add aspects with orbs and applying ([90683bc](https://github.com/marcmarine/alfonsina/commit/90683bc85ebbae57f6514cb3e0e18997014b9e98))
* **astrology:** Add zodiac helpers ([decf5c8](https://github.com/marcmarine/alfonsina/commit/decf5c8e56b55ad20ceef77c4b16a969533f8435))
* **core:** Add degree and aspect geometry ([fec77da](https://github.com/marcmarine/alfonsina/commit/fec77daf4e613d3b9474c2ba41ccd711c7def9e7))
* **core:** Add earth rotation and nutation ([55b4333](https://github.com/marcmarine/alfonsina/commit/55b433355caccd796d33cb16a72557c645a836d7))
* **core:** Add time module with UTC, UT and TT conversions ([9e2f7da](https://github.com/marcmarine/alfonsina/commit/9e2f7da182abf898b826ecb66dcb2448be7646d8))
* **core:** Read local times with time zones ([caa933e](https://github.com/marcmarine/alfonsina/commit/caa933e83bef4eccf86c04fc4c00adb9356a07b0))
* **engines:** Add caelus adapter ([e7fb215](https://github.com/marcmarine/alfonsina/commit/e7fb2158ad58d7a98cdc1b180e50bd02cee5d7de))
* **engines:** Add naelos adapter ([233d283](https://github.com/marcmarine/alfonsina/commit/233d2839364f92b79b0774663dfa1af864ada0bc))
* **engines:** Define astronomy engine contract ([111bd11](https://github.com/marcmarine/alfonsina/commit/111bd113d53147edf45b7b7aa67e89092272614f))
* Expose subpath exports ([6ff2ffc](https://github.com/marcmarine/alfonsina/commit/6ff2ffcc25cfdf0dd5ace20892174698530cc1ac))
