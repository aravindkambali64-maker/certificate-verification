'use strict';

const { Contract } = require('fabric-contract-api');

class CertificateContract extends Contract {

    async initLedger(ctx) {
        console.info('============= START : Initialize Ledger ===========');
        console.info('============= END : Initialize Ledger ===========');
    }

    async issueCertificate(ctx, certId, studentName, course, year, grade) {
        console.info('============= START : Issue Certificate ===========');
        
        const exists = await this.certificateExists(ctx, certId);
        if (exists) {
            throw new Error(`The certificate ${certId} already exists on the blockchain.`);
        }

        const certificate = {
            id: certId,
            studentName: studentName,
            course: course,
            year: year,
            grade: grade,
            issuer: 'G M University',
            issueDate: new Date().toISOString(),
            docType: 'certificate'
        };

        // Store the key/value pair on the ledger
        await ctx.stub.putState(certId, Buffer.from(JSON.stringify(certificate)));
        
        console.info('============= END : Issue Certificate ===========');
        return JSON.stringify(certificate);
    }

    async verifyCertificate(ctx, certId) {
        const certificateJSON = await ctx.stub.getState(certId);
        if (!certificateJSON || certificateJSON.length === 0) {
            throw new Error(`The certificate ${certId} could not be authenticated against the ledger.`);
        }
        return certificateJSON.toString();
    }

    async certificateExists(ctx, certId) {
        const certificateJSON = await ctx.stub.getState(certId);
        return certificateJSON && certificateJSON.length > 0;
    }
}

module.exports = CertificateContract;
