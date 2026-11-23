import Link from "next/link";
import { ArticleCta, CompareTable, StepList } from "./parts";
import ToolFaqAccordion from "@/components/tools/ToolFaqAccordion";
import { CODED_POST_META } from "./postMeta";

const SLUG = "send-large-files-online-free";
const faqs = CODED_POST_META[SLUG].faqs;

const steps = [
  {
    title: "Add the files you want to send",
    detail:
      "Open FileDrops and drag files into the upload area or choose them from your device. Review the queued list and remove anything you do not mean to share before uploading.",
  },
  {
    title: "Choose when the link should expire",
    detail:
      "Select one, five, or seven days. The link also stops working after three downloads, so tell the recipient when to expect it and ask them to save the files locally.",
  },
  {
    title: "Upload and send the link",
    detail:
      "Start the upload, then copy the generated link or share the six-digit receive key. Keep your own original files until the recipient confirms the download worked.",
  },
];

export const tableOfContents = [
  ["quick-answer", "The quick answer"],
  ["choose-a-transfer-method", "Choose the right transfer method"],
  ["send-with-filedrops", "Send a large file with FileDrops"],
  ["what-to-know-first", "Limits and details to know first"],
  ["share-files-safely", "Share files with care"],
  ["faq", "Frequently asked questions"],
].map(([id, text]) => ({ id, text, level: "h2" }));

export default function SendLargeFilesForFree() {
  return (
    <div className="article-html coded-article">
      <p className="article-lead">
        You finish a video, select a folder of photos, or zip a project for a client. Then email
        rejects the attachment. If you only need to deliver the files, a temporary download link
        can be quicker than splitting the attachment or setting up a permanent shared folder.
      </p>
      <p>
        This guide explains how to send large files online for free, when a transfer link makes
        sense, and what to check before you share one. For a short handoff, PixHolm FileDrops lets
        you upload files and send a link or a six-digit receive key without creating an account.
      </p>

      <h2 id="quick-answer">The quick answer</h2>
      <p>
        To send a large file without an email attachment, upload it to a file-transfer service and
        share the download link with the recipient. FileDrops supports files up to 5 GB each and
        drops up to 10 GB total. You choose an expiry of one, five, or seven days; the drop also
        closes after three downloads, whichever comes first.
      </p>
      <p>
        This is useful for a client delivery, a video for an editor, or a batch of photos. If the
        recipient needs to keep collaborating on the same files over time, a shared cloud folder
        may be a better fit.
      </p>

      <h2 id="choose-a-transfer-method">Choose the right transfer method</h2>
      <p>
        The best way to send large files depends on how long the recipient needs access and whether
        they need to work on the files with you. Here is a simple comparison.
      </p>
      <CompareTable
        head={["Method", "Works well for", "Keep in mind"]}
        rows={[
          ["Email attachment", "Small documents sent in a familiar thread", "Provider attachment limits can block large files."],
          ["Temporary transfer link", "One-time delivery of videos, photo batches, or ZIPs", "Links expire; the recipient should download promptly."],
          ["Cloud storage folder", "Ongoing access, collaboration, and version history", "You may need to set permissions and manage the folder."],
        ]}
        highlightColumn={1}
      />
      <p>
        A temporary link is a practical alternative to large email attachments when you want a
        straightforward handoff. It does not replace a backup or a shared workspace. For files that
        need a permanent home, use storage designed for that purpose.
      </p>

      <h2 id="send-with-filedrops">Send a large file with FileDrops</h2>
      <p>
        FileDrops keeps the basic process short: select, set the expiry, and share. Large uploads
        are sent in 4 MB parts, which lets an interrupted chunk resume instead of restarting the
        whole file.
      </p>
      <StepList steps={steps} />
      <ArticleCta
        eyebrow="Ready for a quick handoff?"
        title="Send the files, skip the attachment limit."
        body="Create a temporary download link for a video, photo batch, or project archive."
        href="/tools/filedrops"
        label="Open FileDrops"
      />

      <h2 id="what-to-know-first">Limits and details to know first</h2>
      <ul>
        <li><strong>5 GB per file, 10 GB per drop.</strong> A drop can contain multiple files within the total limit.</li>
        <li><strong>Short retention.</strong> Choose one, five, or seven days. The download limit is three, even if the expiry date is later.</li>
        <li><strong>Recipient access is simple.</strong> The recipient can use the link or six-digit key and does not need an account.</li>
        <li><strong>Preview depends on format and browser.</strong> Supported images, video, audio, and PDFs may preview; other files can still be downloaded.</li>
        <li><strong>Batch downloads have a size ceiling.</strong> Multiple files can be downloaded individually, or together as a ZIP when the archive is within the 512 MB packaging limit.</li>
      </ul>
      <p>
        Keep the page open during upload and wait for it to finish before sending the link. If you
        want to manage a drop later, use the same browser where you created it: the owner dashboard
        is tied to its browser-stored owner token.
      </p>

      <h2 id="share-files-safely">Share files with care</h2>
      <p>
        A link is a convenient way to deliver files, and anyone who gets the link may be able to
        use it. Send it directly to the intended recipient, avoid posting it publicly, and tell
        them when it will expire. If the work is confidential, follow your organization’s approved
        transfer process instead.
      </p>
      <p>
        Do not use a temporary file transfer link for passwords, private keys, or highly sensitive
        personal information. Keep your own backup of important work; a transfer link is designed
        for delivery, not long-term storage. If you are preparing a batch of creative exports,
        <Link href="/blog/how-to-build-a-repeatable-creative-asset-pipeline">this asset handoff workflow</Link>
        can help you name and package it before sending.
      </p>

      <div id="faq">
        <ToolFaqAccordion faqs={faqs} layout="article" />
      </div>
    </div>
  );
}
