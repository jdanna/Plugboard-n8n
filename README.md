<img src="https://raw.githubusercontent.com/jdanna/Plugboard-n8n/main/nodes/Plugboard/plugboard.svg" alt="Plugboard logo" width="96" height="96">

# n8n-nodes-plugboard

[n8n](https://n8n.io) community nodes for [Plugboard](https://plugboard.cc), the hosted work manager.

- **Plugboard** reads and writes boards, columns, groups, items, subitems, comments, files, notebooks, workspaces and members.
- **Plugboard Trigger** starts a workflow when items change. It subscribes to Plugboard's outgoing webhooks for you and checks
  their signatures.

n8n's AI Agent can use the Plugboard node as a tool.

## Requirements

- A Plugboard account and an API key from it (Settings → API keys).
- For Plugboard Trigger: a plan that includes webhooks.
- n8n 2.x. The nodes are tested with n8n 2.50.

## Install

In n8n, open **Settings → Community Nodes**, select **Install**, and enter `n8n-nodes-plugboard`. n8n's
[community nodes guide](https://docs.n8n.io/integrations/community-nodes/installation/) has the details.

After the install, search for **Plugboard** in the node panel.

### Install from source

Use this method to run a version that is not on npm.

1. Build the package. Use Node 22.13 or later.

   ```bash
   git clone https://github.com/jdanna/Plugboard-n8n.git
   cd Plugboard-n8n
   npm install
   npm run build
   npm pack        # writes n8n-nodes-plugboard-<version>.tgz
   ```

2. Install the package into n8n's `nodes` folder (`~/.n8n/nodes`).

   **n8n installed with npm:**

   ```bash
   mkdir -p ~/.n8n/nodes
   cp n8n-nodes-plugboard-*.tgz ~/.n8n/nodes/
   cd ~/.n8n/nodes
   npm install --omit=dev --legacy-peer-deps ./n8n-nodes-plugboard-*.tgz
   ```

   **n8n in Docker** (the official image; replace `n8n` with your container's name, and `<version>` with the
   version):

   ```bash
   docker exec n8n mkdir -p /home/node/.n8n/nodes
   docker cp n8n-nodes-plugboard-<version>.tgz n8n:/home/node/.n8n/nodes/
   docker exec -w /home/node/.n8n/nodes n8n npm install --omit=dev --legacy-peer-deps ./n8n-nodes-plugboard-<version>.tgz
   ```

   Keep `/home/node/.n8n` on a volume, or the node is gone when the container is recreated.

3. Restart n8n.

`--legacy-peer-deps` is necessary. n8n already provides `n8n-workflow`, the package's peer dependency. Without the
flag, npm tries to install it again, with native modules that fail to build.

### For development: load the build folder

Point n8n at `dist/` instead: set `N8N_CUSTOM_EXTENSIONS=/path/to/Plugboard-n8n/dist`, or in Docker mount `dist/` at
`/custom/n8n-nodes-plugboard` and set `N8N_CUSTOM_EXTENSIONS=/custom`. Run `npm run build` and restart n8n after each
change.

## Credential

| Field | |
|---|---|
| Plugboard URL | Your team's address on Plugboard, e.g. `https://acme.plugboard.cc` (the node adds `/api/v1`). |
| API Key | A key from Plugboard's Settings → API keys (`tsk_…`). The node acts as the key's owner, with their access. A read-only key works for reads only, and a key limited to one workspace sees only that workspace. |

The HTTP Request node can use this credential as a predefined credential type (*Plugboard API*). Use it for any endpoint
the node doesn't cover, such as automations, the inbox, panes or exports.

To set up the credential:

1. In Plugboard, open **Settings → API keys** and create a key.
2. In n8n, create a **Plugboard API** credential.
3. Enter your Plugboard URL and the key, then save. n8n tests the key against Plugboard.

## Operations

Items are Plugboard's rows. Boards, items and notebooks can be picked from a list, pasted as a Plugboard link, or given by ID.

| Resource | Operations |
|---|---|
| Board | Create (from a template or a copy of another board, in a folder, shared or private), Delete (to the trash), Get, Get Many, Update |
| Column | Create (labels for status and tag columns, the linked board for connections, other settings as JSON), Delete, Get Many, Update |
| Group | Create, Delete (its items go to the trash), Get Many, Update |
| Item | Create, Create or Update, Delete (to the trash), Duplicate, Get, Get Many, Get History, Move (to a group, or to another board), Update, Click Button |
| Subitem | Create, Get Many. Subitems are items, so the Item operations update, move and delete them. |
| Comment | Create (with mentions, which notify people, and replies), Delete, Get Many, Update |
| File | Upload (to a Files column), Download (one file, or every file in an item's column) |
| Notebook | Create, Delete, Get, Get Many, Update (rename; replace the text, or add to its start or end) |
| Workspace | Get Many, Search Items (by name, across boards) |
| Member | Get Many, Get Me |

Restoring from the trash isn't offered; do that in Plugboard.

### Column values

Item Create, Update and Create or Update, and Subitem Create, list the board's columns as fields. **Map Automatically**
matches input fields to columns by name, ignoring case. **Map Each Column Manually** sets each column on its own.
Values are sent by column ID, so renaming a column doesn't break a workflow. Columns Plugboard computes (formulas, lookups,
auto numbers, created/updated, buttons) aren't listed; File → Upload fills Files columns.

| Column | Value |
|---|---|
| Status, dropdown | A label. Unknown labels are added unless the column's settings turn that off; when they do, the field is a list of the labels. |
| Tags | Labels, comma-separated, or a list. |
| People | Emails, names or user IDs, comma-separated. `me` is the key's owner. |
| Connection | Names or IDs of items on the linked board, comma-separated. |
| Date | A date, or a range as `start/end`. A date column without times keeps the day the value names. |
| Time tracking | `1h 30m`, `1:30` or hours; `start` or `stop` runs the timer. |
| Checkbox, number, rating | As is. |

An empty value leaves the column alone. Turn on **Clear Empty Values** to clear it instead. When Plugboard refuses a
value, the error names the column and the reason, e.g. `Owner: 'x@example.com' is not a member of this workspace`.

**Create or Update** finds the item whose match column equals the incoming value. It updates that item, or creates one if
none matches. If several match, it fails unless **Update All Matches** is on. Each output item has
`_action: created | updated`.

### Reading items

**Output** chooses the shape:

- **Simple** (the default): each column by name, with readable values (labels, people's names, linked items' names),
  next to the item's `id`, `number`, `title`, `group`, `url` and times.
- **Raw**: values keyed by column ID, as Plugboard stores them.
- **Both**: the raw values plus the readable fields.

**Get Many** options:

- **Filters**: conditions on a column, joined by *and* or *or*. A condition can also test the item's group, its times
  and who created or last updated it. Dates take `2026-05-20` or days counted from today (`today`, `today-7`,
  `today+3`), read in the **Timezone** option (UTC by default).
- **Sort**, **Search** and **Group**.
- **Return All** pages through a large board 500 items at a time.

When an item comes from a list, its `url` is built from the credential's Plugboard URL.

### Notebooks

A notebook's text is Markdown. `{{row:<item id>}}` and `{{board:<board id>}}` link items and boards: Plugboard shows each
by name to people who can see it. Adding to the start or end re-reads the text and retries if someone else saved in the
meantime, so concurrent edits aren't lost.

## Plugboard Trigger

| Parameter | |
|---|---|
| Scope | **One Board**, or **Whole Workspace** (workspace admins only; private boards are left out). |
| Events | Item Created, Updated, Deleted, Restored, Moved; Button Clicked; Comment Created; Record Changed (integration records). |
| Only When These Columns Change | For Item Updated. |
| Button | For Button Clicked: only this button. |
| Ignore Changes Made by This Credential | Skips events caused through the API by the key's owner, so a workflow that writes back to the board doesn't trigger itself. |
| Output | **Simple**: the event, who did it, the board, the item as Simple output shows it, and `changes` (column, old, new). **Raw**: the payload as Plugboard sends it. |

Activating the workflow creates a webhook in Plugboard (Settings → Webhooks, named "n8n: <workflow>"). Deactivating
deletes it. Plugboard must be able to reach n8n's production webhook URL from the internet. Plugboard refuses URLs on
private networks (`localhost`, `10.x`, `192.168.x` and the like). Set n8n's `WEBHOOK_URL` to its public address if n8n
is behind a proxy. If the plan doesn't include webhooks, activation fails with Plugboard's message.

**Permissions.**

- Workspace admins can subscribe to any board or to the whole workspace.
- A member who can edit a board can subscribe to that board with their own key.
- Restricted members can't subscribe, because a payload holds the whole item. Ask an admin instead.
- A member's webhook stops delivering if they lose access to the board.

**Delivery.** Each request is signed (`X-Plugboard-Signature`, HMAC-SHA256 with the webhook's secret), and the trigger
refuses unsigned or altered requests with 401. Delivery is at least once, so each run carries `delivery_id` for
deduplication. Events the options filter out are acknowledged without running the workflow, and so are Plugboard's test
pings.

## Example workflows

**Add form responses to a board**

1. Add an **n8n Form Trigger** node with the fields `Name`, `Email` and `Message`.
2. Add a **Plugboard** node. Set Resource to **Item** and Operation to **Create**.
3. Select the board. Set **Name** to `{{ $json.Name }}`.
4. In **Columns**, select **Map Automatically**. The node matches `Email` and `Message` to the columns with those names.

**Notify a channel when a status changes**

1. Add a **Plugboard Trigger** node. Select the board and the event **Item Updated**.
2. In **Options**, set **Only When These Columns Change** to the status column.
3. Add a Slack node (or another message node). Use `{{ $json.item.title }}` and `{{ $json.changes[0].new }}` in the
   message.
4. Activate the workflow.

**Keep a board in step with another system**

1. Add a **Schedule Trigger** node and a node that reads records from the other system.
2. Add a **Plugboard** node. Set Resource to **Item** and Operation to **Create or Update**.
3. In **Columns**, set **Column to Match On** to a column with a unique value, such as an external ID.
4. Map the other columns. The node updates the item that matches, or creates one.

## Development

```bash
npm install
npm run build          # n8n-node build → dist/
npm test               # Vitest: mapping, filters, output, signatures, descriptions, API types
npm run typecheck
npm run lint           # n8n's community node rules (strict mode)
npm run dev            # n8n with these nodes, reloading on change (n8n-node dev)
```

To try the nodes against a local Plugboard, you need access to Plugboard's source. Check it out next to this repository
(`../Plugboard-SaaS`) and run `npm run dev` there. It serves the dev tenant at http://localhost:8787. Then run
`npm run dev` here, and set the credential's Plugboard URL to `http://localhost:8787`.

### Files shared with Plugboard

`plugboard/` holds copies of three files from `shared-cases/` in Plugboard's source:

| File | Used for |
|---|---|
| `openapi.json` | Plugboard's API schema. `nodes/Plugboard/api-types.ts` is generated from it. |
| `webhook_signatures.json` | Signature test cases. The trigger's `signature.ts` must agree with Plugboard's `app/src/services/webhooks.ts`. |
| `palette.json` | Plugboard's named colors. |

After a Plugboard change to the API, webhooks or palette, run `npm run sync:plugboard`. It copies the files from
`../Plugboard-SaaS` (or from `PLUGBOARD_DIR`) and regenerates the API types. Then run `npm test`.

### Release

GitHub Actions publishes the package to npm with a provenance statement (`.github/workflows/publish.yml`). n8n
requires this for verified community nodes.

1. Run `npm run release`. It lints, builds, asks for the new version, updates the changelog, commits, tags and pushes.
2. The tag starts the **Publish** workflow, which publishes the version to npm.

## License

MIT
