# Wali Wali Literature Club!

[Play Meet Jewlid in your browser](https://whatddlc.github.io/mod-ddlc/).

Meet Jewlid is a free fan patch for the EmeraldGreenR Doki Doki Literature Club web port. Jewlid takes Yuri's place on the warning screen, title screen, and in the story's character sprite slots. He also keeps his own club introduction, walk-home choice, next-day follow-up, and poem exchanges.

The new cast adds Ash, Milo, and Kit to the regular Natsuki, Sayori, and Monika portraits and introduces Rory as a fifth member. Start a **New Game** to meet Rory. Help with the booklet during the three poem days, then choose **Stay and finish the booklet with Rory** to play through the club's festival and ending. The booklet title and the way the poem is shared carry into the festival.

Mr. Sidequest, Sir Buffering, and Professor Wi-Fi join the regular cast in the first club meeting. The main menu groups all ten characters into three rows, with Mr. Sidequest, Sir Buffering, and Professor Wi-Fi at the top. Each member has 200 full-body pose sprites, and speaking characters change poses to suit their lines. Jewlid's original red-shirt outfit has a matching set and can be selected from the game's **≡** menu.

After the first club photo, pick Mr. Sidequest’s lost-and-found exhibit, Sir Buffering’s reading, or Professor Wi-Fi’s poetry library. Each route has 25 scenes across the first meeting, the three poem days, and the festival. Your choices affect the project and its ending. You can also continue with the club’s usual plans.

Finish the original [Doki Doki Literature Club](https://ddlc.moe/) first. [Download EmeraldGreenR’s web-port ZIP](https://github.com/EmeraldGreenR/EmeraldGreenR.github.io/archive/40a2e9027a8af01198a267323c635ecbbb4874e0.zip), select it in the browser launcher, and choose **Launch game**. Your files are read and stored in your browser. The launcher runs the port’s own Ren'Py runtime and inserts the Jewlid patch into the local game archive.

The launcher verifies the unmodified web-port build from commit `40a2e9027a8af01198a267323c635ecbbb4874e0`. It can update the patch using web-port files already stored in your browser. The downloadable patch includes the Python installer for players who prefer to set it up locally.

Open the game's **≡** menu and select **Jewlid Outfit** to switch between the club uniform and original red shirt. Jewlid updates in the current scene, and the browser remembers your choice.

## Run this build locally

Download or clone this repository. From its folder, run `python -m http.server 8000 --bind 127.0.0.1`, then open [the local launcher](http://127.0.0.1:8000/). Select the original web-port ZIP and choose **Launch game**.

## Install the standalone patch

Download the [base patch](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Web-Mod.zip) and the eleven pose archives listed below. Extract all twelve into the same folder so they share one `jewlid-mod` directory, then follow the README inside that directory.

- [Jewlid](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-jewlid.zip), [Jewlid's original outfit](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-jewlid_classic.zip), [Ash](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-ash.zip), [Milo](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-milo.zip), [Kit](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-kit.zip), and [Rory](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-rory.zip)
- [Mr. aura](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-aura.zip), [Bitchash](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-bitchash.zip), [Mr. Sidequest](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-kai.zip), [Sir Buffering](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-finn.zip), and [Professor Wi-Fi](https://whatddlc.github.io/mod-ddlc/Meet-Jewlid-Poses-remy.zip)

The pinned browser port includes the original Act 3 script. The [port author's notes](https://raw.githubusercontent.com/EmeraldGreenR/EmeraldGreenR.github.io/40a2e9027a8af01198a267323c635ecbbb4874e0/README.md) identify character-file handling as a potential blocker to progressing past Act 3. Rory's festival story has its own ending through in-game choices.

Meet Jewlid is unaffiliated with Team Salvato.

If browser storage is full, the launcher opens the game in a second tab for the current session. Keep the launcher tab open while playing and select your ZIP again on your next visit.
