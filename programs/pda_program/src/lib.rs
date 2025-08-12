use anchor_lang::prelude::*;


declare_id!("48iuGTavGVDvMVCn5qUJsKwDNWw45UnFXEZtPMRapc4w");


#[program]
pub mod pda_program {
    use super::*;

    pub fn initialize(ctx : Context<Initialize>, name : String) -> Result<()> {
        if name.len() > 10  {
            return Err(ErrorCode::CharacterLimitExceed.into())
        } else {
            ctx.accounts.new_account.name = name;
            msg!("Initialized account successfully with the name");
            return  Ok(());
        }
        
    }   

    pub fn editname(ctx : Context<EditName>, new_name : String) -> Result<()> {
        if new_name.len() > 10 {
            return Err(ErrorCode::CharacterLimitExceed.into());
        } else {
            ctx.accounts.pda_account.name = new_name;
            return Ok(())
        }
    }
}


#[account]
pub struct OnChainData {
    name : String,
}


#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = signer,
        space = 8 + 4 + 10,
        seeds = [b"hello_world", signer.key().as_ref()],
        bump,
    )]
    pub new_account : Account<'info, OnChainData>,
    #[account(mut)]
    pub signer : Signer<'info>,
    pub system_program : Program<'info, System>,
}

#[derive(Accounts)]
pub struct EditName<'info> {
    #[account( mut , seeds = [b"hello_world", signer.key().as_ref()],  bump, )]
    pub pda_account : Account<'info,OnChainData>,
    pub signer : Signer<'info>,
}




#[error_code]
pub enum ErrorCode {
    #[msg("The account is initialized already / The name has been set to account already please use editname option")]
    AccountDiscriminatorAlreadySet,

    #[msg("The name exceeds the character limit(10), please use shorter name")]
    CharacterLimitExceed,
}