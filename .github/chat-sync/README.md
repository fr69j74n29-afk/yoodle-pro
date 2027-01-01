# Yoodle Pro's chats are a copy of Yoodle's

`chat/` is Yoodle's own page, styles and js files. Nobody edits them here: change them in **yoodle-web**, and this copy follows by itself.

- **Every hour** (`.github/workflows/chat-sync.yml`): takes yoodle-web `main`, builds `chat/` again, runs the tests. If all pass, it goes to `main` and `staging` and is published. If not, nothing changes and an issue is opened here.
- **Edit by hand only `chat/pro-frame.js`**: what makes Yoodle's chats fit into Pro. Then build with a new version, so browsers don't keep the old file: `node .github/chat-sync/build-chat.mjs <yoodle-web> . <yoodle-web commit>-2`
- **After a failed update:** fix it in yoodle-web (it tries again by itself), or fix `pro-frame.js` and close the issue.
- **Run now:** Actions > Chats from Yoodle > Run workflow. **Switch off:** Actions > Chats from Yoodle > ... > Disable workflow.
- **Undo an update:** disable the workflow, then revert the commit "Chats from Yoodle ...". Otherwise the next run brings it back.
