(() => {
    "use strict";

    let currentDigest = "";
    let isMD5 = true;
    let interceptEnabled = false;
    let lastSentMessage = "";
    let lastSentDigest = "";

    const algoToggle = document.getElementById('algo-toggle');
    const algoLabel = document.getElementById('algo-label');
    const senderMsg = document.getElementById('sender-message');
    const packetPreview = document.getElementById('packet-preview');
    const receiverPacket = document.getElementById('receiver-packet');
    const packetParticle = document.getElementById('packet-particle');
    const transmissionSection = document.querySelector('section[data-purpose="transmission-logic"]');
    const interceptToggle = document.getElementById('intercept-toggle');

    const resultContainer = document.getElementById('result-container');
    const resultBanner = document.getElementById('result-banner');
    const statusText = document.getElementById('result-status-text');

    function setInterceptState(forceState) {
        if (typeof forceState === "boolean") {
            interceptEnabled = forceState;
        } else {
            interceptEnabled = !interceptEnabled;
        }
        return interceptEnabled;
    }

    if (algoToggle) {
        algoToggle.addEventListener('change', () => {
            isMD5 = !algoToggle.checked;
            algoLabel.innerText = isMD5 ? "MD5" : "SHA-1";
            algoLabel.className = isMD5
                ? "ml-3 text-sm font-medium text-slate-700"
                : "ml-3 text-sm font-medium text-brand-primary";
        });
    }
    if (interceptToggle) {
        interceptToggle.addEventListener('change', () => {
            setInterceptState(interceptToggle.checked);
        });
    }

    function hashMessage(message, algoLabelText) {
        if (typeof CryptoJS === "undefined") {
            throw new Error("CryptoJS library not loaded.");
        }
        if (algoLabelText === "MD5") {
            return CryptoJS.MD5(message).toString();
        }
        return CryptoJS.SHA1(message).toString();
    }

    function buildPacket(message, digest) {
        return `${message}||${digest}`;
    }

    function showPacketPreview(message, digest) {
        packetPreview.innerHTML = "";
        const msgSpan = document.createElement("span");
        msgSpan.className = "text-slate-900";
        msgSpan.textContent = message;
        const sepSpan = document.createElement("span");
        sepSpan.className = "mx-2 text-slate-400";
        sepSpan.textContent = "||";
        const digestSpan = document.createElement("span");
        digestSpan.className = "text-brand-primary font-bold";
        digestSpan.textContent = digest;
        packetPreview.appendChild(msgSpan);
        packetPreview.appendChild(sepSpan);
        packetPreview.appendChild(digestSpan);
    }

    function mutateString(str) {
        if (!str) return "x";
        const index = Math.floor(Math.random() * str.length);
        const replacement = String.fromCharCode(97 + Math.floor(Math.random() * 26));
        return str.slice(0, index) + replacement + str.slice(index + 1);
    }

    function maybeIntercept(packet) {
        if (!interceptEnabled) return packet;
        const separatorIndex = packet.lastIndexOf("||");
        if (separatorIndex === -1) return packet;
        const messagePart = packet.slice(0, separatorIndex);
        const digestPart = packet.slice(separatorIndex + 2);
        if (Math.random() < 0.5) {
            return buildPacket(mutateString(messagePart), digestPart);
        }
        return buildPacket(messagePart, mutateString(digestPart));
    }

    function resetResultBanner() {
        resultContainer.classList.add('hidden');
        resultBanner.className = "p-6 text-center rounded-lg font-bold border-2 text-base transition-all duration-300";
        statusText.innerText = "Processing...";
    }

    window.generateDigest = function generateDigest() {
        const msg = senderMsg.value;
        if (!msg) {
            alert("Please enter a message.");
            return;
        }

        const algo = isMD5 ? "MD5" : "SHA-1";
        currentDigest = hashMessage(msg, algo);
        showPacketPreview(msg, currentDigest);
        resetResultBanner();
    };

    window.sendPacket = function sendPacket() {
        if (!currentDigest) {
            alert("Generate digest first.");
            return;
        }

        resetResultBanner();

        const msg = senderMsg.value;
        const fullPacket = buildPacket(msg, currentDigest);
        const interceptedPacket = maybeIntercept(fullPacket);

        lastSentMessage = msg;
        lastSentDigest = currentDigest;

        transmissionSection.classList.remove('hidden');
        packetParticle.style.display = 'block';
        const isMobile = window.innerWidth < 1024;
        packetParticle.className = isMobile ? 'packet-dot flow-vertical' : 'packet-dot flow-horizontal';

        setTimeout(() => {
            packetParticle.style.display = 'none';
            receiverPacket.value = interceptedPacket;
            transmissionSection.classList.add('hidden');
        }, 1500);
    };

    window.verifyIntegrity = function verifyIntegrity() {
        const packet = receiverPacket.value;
        const separatorIndex = packet.lastIndexOf("||");
        if (separatorIndex === -1) {
            alert("Invalid packet format. Ensure it contains the '||' separator.");
            return;
        }

        const receivedMsg = packet.slice(0, separatorIndex);
        const receivedDigest = packet.slice(separatorIndex + 2);
        const algo = isMD5 ? "MD5" : "SHA-1";
        const computedDigest = hashMessage(receivedMsg, algo);

        resultContainer.classList.remove('hidden');

        const hasOriginal = lastSentMessage !== "" || lastSentDigest !== "";
        if (hasOriginal && receivedMsg !== lastSentMessage) {
            resultBanner.className = "p-6 text-center rounded-lg font-bold border-2 text-base alert-error";
            statusText.innerText = "Security Alert: Message Modified";
            return;
        }

        if (receivedDigest === computedDigest) {
            resultBanner.className = "p-6 text-center rounded-lg font-bold border-2 text-base alert-success";
            statusText.innerText = "Integrity Verified: Message Not Modified";
            return;
        }

        resultBanner.className = "p-6 text-center rounded-lg font-bold border-2 text-base alert-warning";
        statusText.innerText = "Warning: Digest Modified";
    };

    window.toggleIntercept = function toggleIntercept(forceState) {
        return setInterceptState(forceState);
    };
})();
