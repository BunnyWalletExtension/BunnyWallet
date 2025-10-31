import { useState } from "react";
import { ClipboardCopy, CopyCheck } from "lucide-react";

function CopyButton({ textToCopy }: { textToCopy: string }) {
	const [copied, setCopied] = useState(false);

	const handleCopy = () => {
		navigator.clipboard.writeText(textToCopy).then(() => {
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		});
	};

	return (
		<button onClick={handleCopy} className="flex items-center gap-2 px-2 py-1 border rounded">
			{copied ? <CopyCheck className="text-green-500" /> : <ClipboardCopy />}
			<span>{copied ? "Đã copy" : "Copy"}</span>
		</button>
	);
}

export default CopyButton;
