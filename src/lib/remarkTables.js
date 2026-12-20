import { drawnEdgesHtml } from './penHtml.js';

// Markdown tables, ruled by hand. A table keeps its ordinary <table> markup, so
// screen readers still announce rows and columns; this plugin only adds the pen
// strips (the same ones notes and code brackets use) and two wrapper boxes.
//
//   <div class="drawn tbl tbl--ledger">          the frame, if the style has one
//     <div class="tbl__scroll">                  scrolls sideways on a phone
//       <table> ... </table>
//
// Three styles, chosen per post with `tableStyle` in its frontmatter, or for the
// whole site with `defaultTableStyle` in markdownPlugins.js:
//
//   pencil   a pencil line under every row, closed by one at the bottom. Quietest.
//   ledger   a pen box round the table, with pencil lines between rows and columns.
//   bracket  the pencil bracket that code blocks use, with pencil lines between rows.
//
// In every style the header is ruled twice in pen, the second pass a little
// lower and uneven, as if the pen went over it again.
//
// Run this after remarkDirectives and before remarkAiText.

export const TABLE_STYLES = ['pencil', 'ledger', 'bracket'];

// The frame of each style: which sides, in which pen, and whether the rows
// are also divided into columns.
const FRAMES = {
    pencil: { keys: 'b', tone: 'pencil', columns: false },
    ledger: { keys: 'trbl', tone: 'pen', columns: true },
    bracket: { keys: 'uld', tone: 'pencil', columns: false },
};

/** @param {{ style?: string }} [options]  The style for tables whose post names none. */
export function remarkTables({ style = 'pencil' } = {}) {
    return (tree, file) => {
        const chosen = file.data?.astro?.frontmatter?.tableStyle ?? style;
        if (!TABLE_STYLES.includes(chosen)) {
            file.fail(`tableStyle "${chosen}" is not one of ${TABLE_STYLES.join(', ')}`);
        }
        const context = { style: chosen, count: 0 };
        visit(tree, context);
    };
}

function visit(parent, context) {
    if (!parent.children) {
        return;
    }
    parent.children = parent.children.map((node) => {
        if (node.type === 'table') {
            return box(node, context);
        }
        visit(node, context);
        return node;
    });
}

function box(table, context) {
    const frame = FRAMES[context.style];
    const seed = `table:${context.count++}`;
    const rows = table.children;

    rows.forEach((row, r) => {
        row.children.forEach((cell, c) => {
            const name = `${seed}:r${r}:c${c}`;
            let strips = '';
            if (r === 1) {
                strips += headerRule(name);
            } else if (r > 1) {
                strips += drawnEdgesHtml(name, 't', 'pencil', false);
            }
            // A header with no rows under it is ruled on its own bottom edge.
            if (r === 0 && rows.length === 1) {
                strips += headerRule(name, 'b');
            }
            if (frame.columns && c > 0) {
                strips += drawnEdgesHtml(`${name}:l`, 'l', 'pencil', false);
            }
            cell.data = { ...cell.data, hProperties: { ...cell.data?.hProperties, className: ['drawn'] } };
            if (strips) {
                cell.children.unshift(raw(strips));
            }
        });
    });

    return {
        type: 'tableBox',
        data: { hName: 'div', hProperties: { className: ['drawn', 'tbl', `tbl--${context.style}`] } },
        children: [
            raw(drawnEdgesHtml(seed, frame.keys, frame.tone, true)),
            {
                type: 'tableScroll',
                data: {
                    hName: 'div',
                    // A box that scrolls must be reachable from the keyboard.
                    hProperties: { className: ['tbl__scroll'], tabIndex: 0, role: 'region', ariaLabel: 'Table' },
                },
                children: [table],
            },
        ],
    };
}

// The header rule: one firm pen stroke, then a second, thinner pass over it.
function headerRule(name, key = 't') {
    const again = drawnEdgesHtml(`${name}:again`, key, 'pen', false).replace(
        `drawn-edge--${key}`,
        `drawn-edge--${key} drawn-edge--again`,
    );
    return drawnEdgesHtml(name, key, 'pen', true) + again;
}

function raw(value) {
    return { type: 'html', value };
}
