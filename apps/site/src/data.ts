// Real content for the landing page, read from the repository's own manifests so the page can
// never drift from the demos it describes. No React.
import coinRun from '../../../activities/site-coin-run.json';
import shopGiftBundle from '../../../activities/shop-gift-bundle.json';
import practiceFractions from '../../../activities/practice-fractions.json';
import studyBreak from '../../../activities/core-demo-study-break.json';

export const REPO_URL = 'https://github.com/ChukwuebukaHenrey/my-kiro-win';
export const DOCS_URL = 'https://github.com/ChukwuebukaHenrey/my-kiro-win/blob/main/EXTENDING.md';
export const LICENSE_URL = 'https://github.com/ChukwuebukaHenrey/my-kiro-win/blob/main/LICENSE';
export const PRIVACY_URL = 'https://github.com/ChukwuebukaHenrey/my-kiro-win/blob/main/PRIVACY.md';
export const SHOP_URL = 'https://my-kiro-win-shop-challenge.vercel.app/';
export const PRACTICE_URL = 'https://my-kiro-win-practice-path.vercel.app/';
export const CHECK_URL = 'https://my-kiro-win-practice-path.vercel.app/check';

/** The hero's activity (activities/site-coin-run.json), validated in the browser before it plays. */
export const COIN_RUN: unknown = coinRun;
/** The lab's activity (activities/core-demo-study-break.json). */
export const STUDY_BREAK: unknown = studyBreak;

interface ShopItem {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly emoji: string;
}
interface SelectConfig {
  readonly prompt: string;
  readonly min: number;
  readonly max: number;
  readonly budget: number;
  readonly items: readonly ShopItem[];
}
interface RecallConfig {
  readonly prompt: string;
  readonly options: readonly { readonly id: string; readonly label: string }[];
  readonly correctOptionId: string;
  readonly explanation: string;
}
interface Node<C> {
  readonly id: string;
  readonly type: string;
  readonly config: C;
}

function nodeOfType<C>(manifest: unknown, type: string): C {
  const nodes = (manifest as { nodes: readonly Node<C>[] }).nodes;
  const node = nodes.find((n) => n.type === type);
  if (node === undefined) throw new Error(`data: no "${type}" node in the demo manifest`);
  return node.config;
}

/** The bundle step of the live Shop Challenge demo: items, prices, budget and item limits. */
export const SHOP_SELECT: SelectConfig = nodeOfType<SelectConfig>(shopGiftBundle, 'collectionSelect');
/** The first question of the live Practice Path demo, with its answer key and explanation. */
export const PRACTICE_Q1: RecallConfig = nodeOfType<RecallConfig>(practiceFractions, 'recall');
/** Number of questions in the Practice Path demo. */
export const PRACTICE_QUESTIONS: number = (practiceFractions as { nodes: readonly Node<unknown>[] }).nodes.filter(
  (n) => n.type === 'recall',
).length;
