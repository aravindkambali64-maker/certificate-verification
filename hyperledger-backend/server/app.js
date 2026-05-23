const express = require('express');
const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(require('cors')()); // Allow frontend to hit this API

// Serve static files from the frontend directory
app.use(express.static(path.join(__dirname, '../../')));

// Explicitly handle the root route to serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../../index.html'));
});

async function connectToNetwork() {
    // Note: To run this backend, you need a running Hyperledger Fabric Test Network.
    const ccpPath = path.resolve(__dirname, '..', 'connection-org1.json');
    if (!fs.existsSync(ccpPath)) throw new Error('Hyperledger Fabric Connection profile not found. Are your network nodes running?');
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    // Loads the wallet holding credentials for 'appUser'
    const walletPath = path.join(process.cwd(), 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    // Check if user exists in wallet
    const identity = await wallet.get('appUser');
    if (!identity) throw new Error('An identity for the user "appUser" does not exist in the wallet. Run enrollment script first.');

    // Connect to gateway
    const gateway = new Gateway();
    await gateway.connect(ccp, { wallet, identity: 'appUser', discovery: { enabled: true, asLocalhost: true } });

    // Access the GMU tracking channel and our certificate smart contract
    const network = await gateway.getNetwork('mychannel');
    const contract = network.getContract('certificate');

    return { contract, gateway };
}

app.post('/api/issueCertificate', async (req, res) => {
    try {
        const { id, name, course, year, grade } = req.body;
        const { contract, gateway } = await connectToNetwork();

        // This invokes a transaction that mutates the ledger globally
        await contract.submitTransaction('issueCertificate', id, name, course, year, grade);
        await gateway.disconnect();

        res.json({ success: true, message: 'Certificate committed to blockchain ledger permanently.' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/verifyCertificate/:id', async (req, res) => {
    try {
        const { contract, gateway } = await connectToNetwork();

        // This just queries the ledger without committing a transaction
        const result = await contract.evaluateTransaction('verifyCertificate', req.params.id);
        await gateway.disconnect();

        res.json({ success: true, data: JSON.parse(result.toString()) });
    } catch (error) {
        res.status(404).json({ success: false, error: 'Certificate authentic failure. Not found on ledger.' });
    }
});

const PORT = 8080;
app.listen(PORT, () => console.log(`Hyperledger API Gateway Server running on port ${PORT}`));
