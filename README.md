# Meet Jewlid

[Play Meet Jewlid in your browser](https://whatddlc.github.io/mod-ddlc/).

Meet Jewlid is a free fan patch for the EmeraldGreenR Doki Doki Literature Club web port. Jewlid takes Yuri's place on the warning screen, title screen, and in the story's character sprite slots. He also keeps his own club introduction, walk-home choice, next-day follow-up, and poem exchanges.

Finish the original [Doki Doki Literature Club](https://ddlc.moe/) first. [Download EmeraldGreenR’s web-port ZIP](https://github.com/EmeraldGreenR/EmeraldGreenR.github.io/archive/40a2e9027a8af01198a267323c635ecbbb4874e0.zip), select it in the browser launcher, and choose **Launch game**. Your files are read and stored in your browser. The launcher runs the port’s own Ren'Py runtime and inserts the Jewlid patch into the local game archive.

The launcher verifies the unmodified web-port build from commit `40a2e9027a8af01198a267323c635ecbbb4874e0`. It can update the patch using web-port files already stored in your browser. The downloadable patch includes the Python installer for players who prefer to set it up locally.

Open the game's **≡** menu and select **Jewlid Outfit** to switch between the club uniform and original red shirt. Jewlid updates in the current scene, and the browser remembers your choice.

## Run this build locally

Extract the browser build ZIP. From its extracted folder, run `python -m http.server 8000 --bind 127.0.0.1`, then open [the local launcher](http://127.0.0.1:8000/). Select the original web-port ZIP and choose **Launch game**.

Meet Jewlid is unaffiliated with Team Salvato.

If browser storage is full, the launcher opens the game in a second tab for the current session. Keep the launcher tab open while playing and select your ZIP again on your next visit.
