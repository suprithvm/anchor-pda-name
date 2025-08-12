import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PdaProgram } from '../target/types/pda_program';
import { assert } from "chai";

describe("PDA program Test", () => {
    anchor.setProvider(anchor.AnchorProvider.env());

    const program = anchor.workspace.PdaProgram as Program<PdaProgram>;
    let pda : anchor.web3.PublicKey;
    let bump : number;

    before(() => {
        [pda,bump] = anchor.web3.PublicKey.findProgramAddressSync(
          [Buffer.from("hello_world"), program.provider.wallet.publicKey.toBuffer()],
           program.programId,
        )
    })

    it("Initialize with name", async () => {
        const tx = await program.methods.initialize("suprith")
        .accounts({
          newAccount : pda,
          signer : program.provider.wallet.publicKey,
          system_program : anchor.web3.SystemProgram.programId,
        })
        .rpc();

        console.log(tx);

        const account = await program.account.onChainData.fetch(pda);
        console.log("Stored name in PDA is : " + account.name);
        assert.equal(account.name, "suprith");
    });

    it("Edit name Test", async () => {
        const tx = await program.methods.editname("sup")
        .accounts({
          pda_account : pda,
          signer : program.provider.wallet.publicKey,
        })
        .rpc();

        console.log(tx);

        const account = await program.account.onChainData.fetch(pda);

        console.log("Data in PDA after edit is : " + account.name);

        assert.equal(account.name, "sup");
    });

    it("Initialize with Other Account", async () => {

        const new_Account = anchor.web3.Keypair.generate();

        const sig = await program.provider.connection.requestAirdrop(
          new_Account.publicKey,
          2 * anchor.web3.LAMPORTS_PER_SOL
        );

        await program.provider.connection.confirmTransaction(sig, "confirmed");

        const [pda,bump] = anchor.web3.PublicKey.findProgramAddressSync(
          [Buffer.from("hello_world"), new_Account.publicKey.toBuffer()],
          program.programId
        )
        const tx = await program.methods.initialize("vardhan")
        .accounts({
          newAccount : pda,
          signer : new_Account.publicKey,
          system_program : anchor.web3.SystemProgram.programId,
        })
        .signers([new_Account])
        .rpc();
        
        console.log(tx);

        const account = await program.account.onChainData.fetch(pda);
        console.log("Data in other Account : " + account.name);
        assert.equal(account.name, "vardhan");

    })


})