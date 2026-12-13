/* =====================================================================
   IEC Partner Portal — standalone app.
   ---------------------------------------------------------------------
   The portal is its own product: this shell is the whole partner
   experience (front door, agreement step, and the six sections —
   Dashboard · My referrals · Earnings · Invited partners ·
   Resources · Settings). No marketing-site chrome, no Suite, no
   Desk: a partner's FIRST access opens through his one-time
   activation link (registration -> credentials -> signatures);
   from then on he signs in with his own username + password and
   sees only his own data, served by /api/contractors.

   Preview mode: open with ?demo=1 to walk the whole portal on a
   built-in sample dataset (the TEST AUDIT test partner). Demo
   mode never calls the API and never saves anything.
   ===================================================================== */
(function () {
  'use strict';
  var LANG = window.PARTNER_PORTAL_LANG === 'es' ? 'es' : 'en';

  /* ------------------------- i18n ------------------------- */
  var T = {
    en: {
      product: 'Partner Portal', loading: 'Loading your portal…',
      nav_dashboard: 'Dashboard', nav_referrals: 'My referrals', nav_earnings: 'Earnings',
      nav_partners: 'Invited partners', nav_resources: 'Resources', nav_settings: 'Settings',
      sign_out: 'Sign out', questions: 'Questions? Write to',
      admin_title: 'Portal administration',
      admin_sub: 'The office dashboard: every partner, their state, their referrals, fees and the program materials — every control wired to the same store the Desk uses.',
      admin_loading: 'Loading the office view…',
      admin_partners: 'Partners', admin_active: 'Active partners', admin_referrals: 'Referrals',
      admin_fees_earned: 'Fees earned (all partners)', admin_fees_paid: 'Fees paid (all partners)',
      admin_col_partner: 'Partner', admin_col_signin: 'Sign-in', admin_col_clients: 'Clients',
      admin_col_fees: 'Fees earned / paid', admin_username: 'Username',
      admin_pw_set: 'password set', admin_pw_unset: 'no password yet',
      admin_no_partners: 'No partner records yet.', admin_no_referrals: 'No referrals yet.',
      admin_col_business: 'Business', admin_col_stage: 'Stage', admin_col_fee_status: 'Fee status',
      admin_tab_overview: 'Overview', admin_tab_fees: 'Fees & earnings', admin_materials: 'Materials & sources',
      admin_recent: 'Recent referrals', admin_view: 'View', admin_back_partners: '← Back to partners', admin_back_referrals: '← Back to referrals',
      admin_send_invite: 'Send invitation email', admin_mint_link: 'Mint activation link', admin_mark_agreement: 'Mark agreement signed',
      admin_mark_nda: 'Mark NDA signed', admin_reset_pw: 'Email password-reset link', admin_pause: 'Pause', admin_resume: 'Resume',
      admin_revoke: 'Revoke', admin_reactivate: 'Reactivate', admin_delete: 'Delete', admin_copy_client: 'Copy client link', admin_copy_invite: 'Copy invite link',
      admin_client_link: 'Client link', admin_invite_link: 'Invite link', admin_evidence: 'Evidence for the next step',
      admin_advance_to: 'Advance to', admin_stage_final: 'Final stage reached.', admin_advance_fee_to: 'Advance fee to',
      admin_owner_gross: 'Owner Gross on the closed license ($)', admin_set_approved: 'Amount approved ($)',
      admin_save_amount: 'Save amount', admin_clear_amount: 'Clear amount', admin_holds: 'Link holds awaiting a ruling',
      admin_credit: 'Credit to partner', admin_dismiss: 'Dismiss', admin_download: 'Download',
      admin_fees_outstanding: 'Fees outstanding (all partners)', admin_fee_earned: 'Earned', admin_fee_outstanding: 'Outstanding', admin_fee_paid: 'Paid',
      admin_done: 'Done — saved.', admin_done_invite: 'Invitation email sent.', admin_done_link: 'Activation link minted — copy it below.', admin_done_reset: 'Password-reset link emailed.', admin_done_deleted: 'Partner deleted.', admin_delete_confirm: 'Delete this partner record? This cannot be undone.',
      admin_register_partner: 'Register partner', admin_register_hint: 'One step: the partner is registered and the invitation is emailed from info@iecincglobal.com in the same click.',
      admin_register_submit: 'Register partner & send invitation', admin_register_cancel: 'Cancel',
      admin_reg_name: 'Partner name', admin_reg_company: 'Company', admin_reg_email: 'Email', admin_reg_phone: 'Phone', admin_reg_type: 'Partner type',
      admin_reg_street: 'Business street address', admin_reg_city: 'City', admin_reg_state: 'State', admin_reg_zip: 'ZIP', admin_reg_website: 'Website',
      admin_reg_notes: 'Notes for the office',
      admin_reg_company_t: 'Company — channel fields', admin_reg_contact_t: 'Main contact', admin_reg_ac_t: 'Additional contact',
      admin_reg_lead_t: 'Lead source', admin_reg_iec_t: 'IEC record',
      admin_reg_industry: 'Industry', admin_reg_location: 'Location', admin_reg_staff: 'Staff count', admin_reg_years: 'Years in business',
      admin_reg_systems: 'Systems', admin_reg_next: 'Next steps', admin_reg_title: 'Title',
      admin_reg_lead: 'Lead source', admin_reg_lead_details: 'Lead source details',
      admin_reg_ac_name: 'Name', admin_reg_ac_title: 'Title', admin_reg_ac_email: 'Email', admin_reg_ac_phone: 'Phone',
      admin_review_none: 'Not reviewed', admin_review_pending: 'Awaiting review', admin_reviewed: 'Reviewed — ready to push',
      admin_pushed: 'Pushed to channel',
      admin_ds_title: 'Channel', admin_ds_review: 'Channel review', admin_ds_mark_reviewed: 'Mark reviewed',
      admin_ds_copy_pack: 'Copy channel registration', admin_ds_open_link: 'Open channel referral link',
      admin_ds_ref_label: 'Channel deal link', admin_ds_record_push: 'Record push to channel',
      admin_ds_copied: 'Registration copied — paste it into the channel.',
      admin_ds_ref_hint: 'Paste the deal link from the channel after the manual push.',
      admin_ds_ref_required: 'Paste the Channel deal link first.',
      admin_done_reviewed: 'Marked reviewed — ready to push.', admin_done_pushed: 'Push to the channel recorded.',
      admin_pending_review: 'Pending review',
      admin_done_registered: 'Partner registered — invitation email sent.', admin_registered_no_email: 'Partner registered, but the invitation email failed — use Send invitation email on the record to retry.',
      admin_action_failed: 'That action did not go through',
      ds_title: 'External match', ds_mirror_state: 'External mirror', ds_state_awaiting: 'Awaiting review', ds_state_reviewed: 'Reviewed', ds_state_pushed: 'Pushed', ds_state_failed: 'Push failed',
      ds_review: 'Mark reviewed', ds_push: 'Push', ds_fail: 'Mark push failed', ds_fail_reason: 'Reason (optional)', ds_push_ref: 'External reference (optional)',
      ds_push_note: 'The office completes the external registration through the IEC referral link (the external system has no API — nothing is written automatically); this click records the push.',
      ds_bpc_note: 'Boston Pain Center never mirrors externally.',
      ds_deal_amount: 'Deal amount', ds_stage: 'External stage', ds_stage_reading: 'External equivalent (IEC reading)', ds_stage_recorded: 'External stage (recorded externally)', ds_lock_note: 'Locked: the DCSA is signed',
      ds_rep: 'External rep', ds_lead_source: 'Lead source', ds_lead_details: 'Lead source details', ds_seller_contacts: 'Seller contacts', ds_main: 'Main',
      ds_website: 'Website', ds_next_steps: 'Next steps', ds_industry: 'Industry', ds_location: 'Location', ds_staff: 'Staff', ds_years: 'Years in business', ds_systems: 'Systems',
      ds_dcsa_status: 'DCSA status', ds_manifest_status: 'Manifest status', ds_recordings: 'Recordings', ds_activity: 'Activity timeline',
      ds_in_external: 'Mirrored', ds_awaiting_review: 'Awaiting review',
      fc_title: 'Forecast', fc_pipeline: 'Projected pipeline value', fc_fees: 'Projected fees',
      fc_by_partner: 'Forecast by partner', fc_by_stage: 'Pipeline by stage',
      fc_note: 'Projected — an office estimate from the expected value on each referral. Not earned fees.',
      fc_with_value: 'with expected value', fc_no_value: 'No expected value yet', fc_referrals: 'Referrals',
      fc_expected: 'Expected value ($)', fc_projected_fee: 'Projected fee',
      fc_save_expected: 'Save expected value', fc_clear_expected: 'Clear',
      fc_show_all: 'Show all', fc_filtered: 'Filtered',
      fc_partner_referrals: "This partner's referrals", fc_no_partner_referrals: 'No referrals for this partner yet.',
      fc_forecast: 'Forecast',
      ds_change_title: 'Requested corrections', ds_change_none: 'No corrections requested.', ds_change_field: 'Field', ds_change_value: 'New value', ds_change_requested: 'Requested', ds_change_apply: 'Apply', ds_change_reject: 'Reject',
      ds_field_website: 'Website', ds_field_businessCity: 'City', ds_field_businessState: 'State', ds_field_locations: 'Locations', ds_field_employees: 'Employees', ds_field_systems: 'Systems', ds_field_yearsRecords: 'Years of records',
      welcome: 'Welcome', status: 'Status',
      agreement: 'Referral Agreement', nda: 'NDA', signed: 'signed', pending: 'pending',
      frozen_paused: 'Your portal is paused. This is a read-only view of your clients — nothing can be added or changed while paused.',
      frozen_revoked: 'Your partnership is revoked. This is a frozen, read-only view of your clients — nothing can be added or changed, and your clients\u2019 steps do not move.',
      fast_start: 'Your fast start', next_step: 'Next step', fs_agreement: 'Accept your agreement', fs_link: 'Copy your client link',
      fs_education: 'Attend a partner education session', fs_payouts: 'Set up your payouts',
      stat_referrals: 'Referrals', stat_payable: 'Payable', stat_paid: 'Paid', stat_projected: 'Projected',
      your_client_link: 'Your client link',
      link_expl: 'Email this IEC link to a business owner you are introducing. It opens your personal IEC registration page: the owner registers his company and completes the short counts-only questionnaire, and the client is credited to you. The link stays yours while your partnership is active; if your portal is paused or revoked, registrations through it are held for IEC\u2019s review instead.',
      your_link: 'Your link', copy_link: 'Copy the link', link_copied: 'Link copied.',
      copy_hint: 'Select the text and copy it manually.',
      qr_hint: 'Owners can also scan this code to open your registration page.',
      email_template: 'Ready-to-send email — copy it into your own email, adjust anything above the link, and send it from your address',
      copy_email: 'Copy the email', email_copied: 'Email copied — paste it into your own email.',
      edu_highlights: 'Start learning', edu_film_t: 'The Partner Program film (3 minutes)',
      edu_film_d: 'How the program works, what a partner does, and how fees are earned.',
      edu_webinar_t: 'Partner education webinar', edu_webinar_d: 'The full walk-through: your role, your portal, counts only, and the process from introduction to closed license.',
      edu_guides_t: 'Guides & sharing', edu_guides_d: 'IEC\u2019s partner guides, scripts and templates — in the Resources section.',
      watch: 'Watch', open_resources: 'Open Resources',
      referrals_title: 'My referrals', referrals_sub: 'Your companies only — each one\u2019s stage, timeline, and the amount IEC has approved.',
      col_business: 'Business', col_type: 'Type', col_stage: 'Stage', col_contact: 'Contact', col_date: 'Date', col_approved: 'Amount approved', col_fee: 'Your fee',
      no_clients: 'No clients yet — add your first one.', add_client: 'Add a client',
      back_referrals: '← Back to my referrals',
      stage_progress: 'Progress', timeline: 'Timeline — every step, dated',
      amount_approved: 'Amount approved by IEC', amount_pending: 'IEC has not approved an amount for this client yet. The approved amount appears here the moment IEC approves it — IEC never estimates one in advance.',
      your_fee: 'Your fee on this client',
      fee_none: 'No fee yet — your fee is set when this client\u2019s first license closes.',
      fee_line: 'Owner gross {gross} · your fee {fee}',
      fee_paid_on: ' · paid on {date}', fee_due: ' · due within 15 days after IEC is paid',
      profile: 'Client profile', answers: 'Questionnaire answers (counts only)',
      no_answers: 'No answers recorded yet — they appear here when the questionnaire is answered.',
      owner_contact: 'Owner contact', business_type: 'Business type', registered_through: 'Registered through',
      through_link: 'Your client link', through_you: 'You entered this client',
      location: 'Location', locations: 'Locations', employees: 'Full-time employees', desk_staff: 'Local desk staff',
      systems: 'Systems', years_records: 'Years of records', added_on: 'Added',
      send_q: 'Send the owner the questionnaire, then record that you sent it:',
      open_q: 'Open the client questionnaire', i_sent_q: 'I sent the questionnaire',
      q_ref: 'Questionnaire submission on record: {ref}',
      step_record_fail: 'That step could not be recorded — please try again.',
      qual_title: 'First, a quick qualification check',
      qual_expl: 'This program starts at 20+ local desk staff (remote and offshore desk staff count). Healthcare, legal, accounting, energy and engineering businesses qualify at any headcount.',
      qual_band: 'How many local desk staff does the business have on payroll?',
      qual_industry: 'What kind of business is it?',
      band_under: 'Under 20', band_2034: '20–34', band_3575: '35–75', band_76200: '76–200', band_over: 'Over 200',
      qual_continue: 'Continue', qual_fail: 'This business does not qualify yet: the program starts at 20+ local desk staff for this business type. When its desk team grows to 20 or more, you can register it here.',
      add_expl: 'Add a business owner you are introducing to IEC\u2019s data-licensing program. A client can be registered by one partner only — first to register wins; if the business is already registered, your add will be refused without naming anyone. Counts only: totals and distributions, never individual records, never patient or customer information.',
      f_business: 'Business legal name', f_owner: 'Owner contact name', f_email: 'Owner contact email',
      f_locations: 'Locations (count)', f_employees: 'Full-time employees', f_systems: 'Systems they run (names)',
      f_years: 'Years of records', add_this: 'Add this client', adding: 'Adding your client…',
      added_ok: 'Client added. Open the client below to send the questionnaire.',
      err_nda: 'Please complete both signatures first — clients open once IEC records them.',
      err_already: 'This business is already registered. A client can be registered by one partner only.',
      err_identifier: 'One of the answers contains an email address, a phone number or an ID number. Counts only — please remove it and save again. Nothing was saved.',
      err_session: 'Your session ended — sign in again with your username and password.',
      err_fields: 'Please check the fields and try again.', err_generic: 'Something went wrong — please try again.',
      q_title: 'Client information — the counts-only questionnaire',
      q_expl: 'Answer with the owner what you already know; anything left blank can be completed by the owner on the questionnaire itself. Counts only — an answer containing an email address, a phone number or an ID number will be refused and nothing will be saved.',
      earnings_title: 'Earnings', earnings_sub: 'Your referral fees — projected from IEC-approved amounts only, payable when earned, paid when IEC pays you.',
      e_projected_n: 'Fees on amounts IEC has approved, licenses not yet closed', e_payable_n: 'Earned and due to you', e_paid_n: 'Paid out to you', e_earned: 'Earned to date',
      schedule_title: 'Your referral fee schedule', schedule_adopted: 'Schedule adopted',
      schedule_fine: 'Your fee is 3% of the first $250,000 of the owner\u2019s gross on a client\u2019s first closed license — the gross the owner receives — plus 1% of the owner\u2019s gross above $250,000, with no cap. Paid once per client, on their first closed license only (renewals earn no fee), within 15 days after IEC is paid. The fee is payable by IEC and is never deducted from any amount payable to the owner.',
      col_gross: 'Owner gross — first closed license',
      payout_title: 'Getting paid', payout_set: 'Payouts are set up: {method} · account ending {last4}.',
      payout_notset: 'Your payouts are not set up yet. Add your payout method in Settings so IEC can pay your fees without delay.',
      method_wire: 'Wire transfer', method_check: 'Check', go_settings: 'Open Settings',
      tax_title: 'Tax form — W-9 / W-8BEN', tax_on: 'Tax form on file — {type}, uploaded {date}. To replace it, upload a new one.',
      tax_off: 'IEC needs your tax form before your first fee can be paid. Upload your completed W-9 (or W-8BEN, if that is the form that applies to you) — PDF, PNG or JPG, up to 10 MB. IEC keeps it on file with your payout record.',
      tax_type: 'Form type', tax_upload: 'Upload tax form', tax_uploading: 'Uploading…', tax_ok: 'Your tax form is on file with IEC.', tax_fail: 'That file could not be uploaded — please use a PDF, PNG or JPG under 10 MB and try again.',
      agr_accepted_line: 'Agreement accepted — version {version}, {when}.',
      agr_email_note: 'Receiving the agreement by email alone does not count as acceptance — acceptance happens here, in your portal, and IEC records the version and the exact time.',
      agr_status_office: 'Agreement: signed — recorded by the IEC office {when}.',
      doc_view_agreement: 'View agreement', doc_view_cnda: 'View CNDA', doc_download_pdf: 'Download PDF',
      doc_back: 'Back', doc_your_copy: 'Your signed copy',
      doc_agr_heading: 'IEC Contractor Referral Agreement', doc_cnda_heading: 'Confidentiality Agreement (CNDA)',
      doc_load_fail: 'This document could not be loaded — please try again.',
      doc_ndaline: 'NDA: signed — recorded by IEC.',
      nda_accepted_line: 'CNDA signed in the portal — recorded {when}.',
      downloads: 'Downloads', dl_plan: 'Download plan summary (PDF)', dl_csv: 'Download earnings (CSV)',
      partners_title: 'Invited partners', partners_sub: 'Partners you personally invited to IEC. IEC\u2019s program is direct: you see only your own invitees — no levels, no network, and no partner ever sees another partner\u2019s earnings.',
      your_invite_link: 'Your invitation link', invite_expl: 'Send this link to someone who should become an IEC partner. His request arrives connected to you, and he appears in your list below once he asks for access.',
      invite_message: 'Ready invite message — copy it into your own email or message',
      copy_message: 'Copy the message', message_copied: 'Message copied.',
      col_partner: 'Partner', col_company: 'Company', col_joined: 'Requested',
      no_invited: 'You have not invited any partners yet — send your invitation link to your first one.',
      resources_title: 'Resources', resources_sub: 'Your IEC education shelf — everything IEC-branded, produced by IEC for its partners.',
      res_getting_started: 'Getting Started', res_webinars: 'Webinars', res_guides: 'Guides & sharing', res_brand: 'Brand downloads',
      slot_in_production: 'In production — IEC is preparing this item; it appears here when it is published.',
      res_how_t: 'How licensing works', res_how_d: 'The owner-facing explanation of data licensing — what it is, what it is not, and how a license closes.',
      res_firstweek_t: 'Your first week', res_firstweek_d: 'Copy your client link. Send it to two owners you know. Register one company yourself. Attend the partner education session. Set up your payouts.',
      res_owner_webinar_t: 'The owner webinar', res_owner_webinar_d: 'IEC\u2019s data-licensing webinar for business owners — share it with owners who want the full picture before they register.',
      res_logo_t: 'IEC logo package', res_logo_d: 'The IEC, Inc. logo for your partner materials — use it as provided; IEC branding is never altered.',
      dl_logo: 'Download the IEC logo',
      settings_title: 'Settings', settings_sub: 'Your profile, your IEC email, and how IEC pays you.',
      s_profile: 'Profile', s_company: 'Company', s_phone: 'Mobile / phone', s_street: 'Street address', s_city: 'City', s_state: 'State', s_zip: 'ZIP',
      s_website: 'Website', s_save: 'Save profile', s_saved: 'Profile saved.',
      s_identity: 'Your name and sign-in email are your identity of record — they match your signed agreement and do not change here. Write to info@iecincglobal.com if either ever needs correcting.',
      s_iec_email: 'Your IEC email', s_iec_email_expl: 'IEC assigns and provisions your program mailbox — you only receive it. Use it for program business; sign in through IEC webmail or add it to your mail app. IEC suspends the mailbox if a partnership is paused or revoked.',
      assigned_by: 'Assigned by IEC',
      s_payout: 'Payout settings', s_method: 'Payout method', s_last4: 'Account last 4 digits',
      s_last4_hint: 'Only the last 4 digits — never enter a full account number here. IEC confirms full payout details with you directly.',
      s_save_payout: 'Save payout settings', s_payout_saved: 'Payout settings saved.',
      front_hero_k: 'IEC, Inc. · Partner Portal',
      front_hero_t: 'The IEC Partner Portal',
      front_hero_p: 'The private portal for IEC\u2019s partners: register the companies you introduce, follow each one through the process, and track your referral fees. Everything here is IEC, Inc. — partners work with IEC directly.',
      front_enter_t: 'Enter your portal',
      front_enter_p: 'Your portal is personal: sign in below with the username and password you created — sign-in sets your access for 30 days. First time here? Your first access opens through the one-time activation link from your invitation, once both of your signatures stand — the Contractor Referral Agreement and the NDA.',
      front_enter_p2: 'Lost your invitation link, or never received one? Write to info@iecincglobal.com and IEC will re-issue it.',
      signin_t: 'Sign in',
      signin_p: 'Sign in with your username and password. First time here? Use the activation link from your invitation — it works once and takes you through registration and your signatures.',
      signin_label: 'Activation code or full sign-in link',
      signin_btn: 'Sign in to my portal',
      signin_working: 'Signing you in…',
      signin_failed: 'That code or link did not work — it may have expired or already been used. Write to info@iecincglobal.com and IEC will re-issue your sign-in link.',
      signin_first: 'Your sign-in link is valid. Registration and your signature steps come first — your portal opens as soon as both signatures stand.',
      li_user: 'Username', li_pass: 'Password',
      li_failed: 'That username or password did not work — check both and try again.',
      show_pw: 'Show password', hide_pw: 'Hide password',
      passkey_btn: 'Sign in with passkey (Face / fingerprint)',
      passkey_hint: 'No passkey yet? Sign in with your password, then set one up in Settings.',
      passkey_failed: 'That passkey did not work — sign in with your username and password.',
      passkey_unsupported: 'Passkey sign-in needs a browser with Face ID, fingerprint, or a device PIN. Your password still works.',
      passkey_setup_t: 'Passkey sign-in',
      passkey_setup_p: 'Add a Face ID, fingerprint, or device-PIN passkey for this portal. Your password stays as the fallback.',
      passkey_setup_btn: 'Set up a passkey on this device',
      passkey_setup_ok: 'Passkey set up. Next time, sign in with Face ID, fingerprint, or your device PIN.',
      ft_t: 'First time here?',
      ft_p: 'Use the activation link from your invitation — it works once, and it walks you through registration, your username and password, and your signatures. After that first visit, you sign in with your username and password.',
      ft_btn: 'Continue with my activation link',
      forgot_link: 'Forgot your password?',
      forgot_p: 'Enter the email on your partner record and we will email you a password-reset link. The link works once and expires in one hour. (No password yet? Use “Forgot your sign-in link?” below.)',
      forgot_label: 'Email on your partner record',
      forgot_btn: 'Email me a reset link',
      forgot_working: 'Sending…',
      forgot_sent: 'If that email matches a partner record with a password set, a reset link is on its way. Check your inbox — the link works once and expires in one hour.',
      recover_link: 'Forgot your sign-in link?',
      recover_p: 'First time here, or lost the activation link from your invitation? Enter the email on your partner record and we will email you a fresh sign-in link. A fresh link replaces any sign-in link you were sent before.',
      recover_label: 'Email on your partner record',
      recover_btn: 'Email me a new sign-in link',
      recover_working: 'Sending…',
      recover_sent: 'If that email matches an active partner record, a new sign-in link is on its way. Check your inbox — the link works once.',
      reg_t: 'Register with IEC',
      reg_type_t: 'How are you registering?',
      reg_type_p: 'Choose the registration that matches you — IEC records your choice on your partner record.',
      reg_individual: 'As an individual', reg_individual_d: 'You personally are the partner — your full legal name is your registration.',
      reg_company: 'As a company', reg_company_d: 'Your company is the registered partner, and you are its contact person.',
      reg_app_t: 'Your registration application',
      reg_app_p: 'Confirm your details — what IEC already holds is filled in for you. Your email is your identity of record and does not change here.',
      f_legal_name: 'Your full legal name', f_contact: 'Contact person — full legal name', f_company_legal: 'Company legal name',
      reg_continue: 'Continue', reg_fail: 'That step could not be saved — check the fields and try again.',
      cred_t: 'Create your username and password',
      cred_p: 'This is how you sign in from now on. Choose a username, and a password of at least 12 characters.',
      cred_user: 'Choose a username', cred_user_hint: '3–40 characters: letters, numbers, dots, dashes or underscores.',
      cred_pass: 'Create a password', cred_pass2: 'Type the password again',
      cred_btn: 'Save and continue', cred_match: 'The two passwords do not match.', cred_weak: 'Your password needs at least 12 characters.',
      cred_gate_t: 'One step before your dashboard',
      cred_gate_p: 'Your partnership is active. Create the username and password you will sign in with from now on — then your dashboard opens.',
      cred_gate_btn: 'Save and open my dashboard',
      reset_t: 'Reset your password',
      reset_p: 'Choose a new password — at least 12 characters. Setting it signs out every other device signed in to your portal.',
      reset_new: 'New password', reset_btn: 'Set my new password',
      reset_ok: 'Your password is set.', reset_go: 'Go to sign in',
      reset_fail: 'That reset link did not work — it may have expired or already been used. Ask for a fresh one from the sign-in page.',
      pointer_new: 'New to IEC?',
      pointer_link: 'Request access on the Partner Portal page',
      front_req_t: 'Request access',
      front_req_p: 'Not a partner yet? Request access below. IEC reviews every request; signing the agreement and the NDA comes before any access opens.',
      invited_by_line: 'You were invited by {name} ({company}). Your request arrives connected to your inviter.',
      join_title: 'Join as an IEC partner',
      su_name: 'Your full legal name', su_company: 'Your company', su_email: 'Email', su_phone: 'Phone',
      su_type: 'What best describes you?', su_street: 'Business street address', su_city: 'City', su_state: 'State', su_zip: 'ZIP',
      su_website: 'Website', su_heard: 'How did you hear about IEC?', su_notes: 'Anything IEC should know?',
      su_send: 'Send the request', su_sending: 'Sending…',
      su_ok: 'Thank you — your request is with IEC. The next step is signing: IEC will send your Contractor Referral Agreement and the NDA, and your portal opens once both signatures are recorded.',
      su_dup: 'This email is already registered with the IEC partner program. If that is you, write to info@iecincglobal.com and we will take it from there.',
      agr_title: 'One step before your portal opens',
      agr_expl: 'Your activation link is valid. The IEC Contractor Referral Agreement below is your signature step: read it in full, type your full legal name exactly as it appears on your invitation record, and accept. IEC records your acceptance — name, time, and the agreement version — as your signature.',
      agr_for: 'Agreement for {name} · {company}',
      agr_status_signed: 'Agreement accepted — version {version}, recorded {when}.',
      agr_typed: 'Type your full legal name', agr_accept: 'I have read the agreement and I accept it — this is my signature',
      agr_sign_btn: 'Accept and sign', agr_name_mismatch: 'Type your full legal name exactly as it appears on your invitation record.',
      agr_fail: 'That acceptance could not be recorded — please try again.',
      nda_step_t: 'The confidentiality step',
      nda_step_p: 'One signature remains: IEC\u2019s confidentiality agreement (CNDA). Read it in full below, type your full legal name exactly as it appears on your invitation record, and sign. IEC records your signature — name, time, and the CNDA version — and your portal opens through this same activation link.',
      nda_open: 'Open the NDA to sign',
      nda_typed: 'Type your full legal name', nda_accept: 'I have read the confidentiality agreement and I sign it — this is my signature',
      nda_sign_btn: 'Sign the CNDA', nda_name_mismatch: 'Type your full legal name exactly as it appears on your invitation record.',
      nda_fail: 'That signature could not be recorded — please try again.',
      nda_email_note: 'Receiving the CNDA by email alone does not count as signing — signing happens here, in your portal, and IEC records the version and the exact time.',
      agr_done_t: 'Both signatures stand',
      agr_done_p: 'Your agreement and your NDA are both recorded. Open your portal:',
      agr_open_btn: 'Open my portal',
      demo_ribbon: 'Preview — sample data (TEST AUDIT test partner). Nothing here is saved.',
      demo_blocked: 'Preview only — sample data, nothing is saved.',
      stage_added: 'Added', stage_questionnaire_sent: 'Questionnaire sent', stage_questionnaire_answered: 'Questionnaire answered',
      stage_assessment_done: 'Assessment done', stage_cnda_sent: 'NDA sent', stage_cnda_signed: 'NDA signed',
      stage_ready_to_register: 'Ready to register', stage_registered: 'Registered',
      stage_intake_review: 'Data intake review', stage_valuation_packaging: 'Valuation and packaging',
      stage_presented: 'Presented', stage_buyer_diligence: 'Diligence', stage_offer_received: 'Offer received',
      stage_negotiating_terms: 'Negotiating terms', stage_license_sent: 'License sent', stage_license_signed: 'License signed',
      stage_data_delivery: 'Data delivery', stage_acceptance_review: 'Acceptance review', stage_awaiting_payment: 'Awaiting payment',
      stage_deal_closed: 'Deal closed', stage_fee_earned: 'Fee earned', stage_fee_paid: 'Fee paid',
      ind_home_health: 'Home health', ind_physical_therapy: 'Physical therapy', ind_medical_practice: 'Medical practice',
      ind_pharmacy: 'Pharmacy', ind_gas_convenience: 'Gas / convenience', ind_general_business: 'General business'
    },
    es: {
      product: 'Portal de Socios', loading: 'Cargando su portal…',
      nav_dashboard: 'Panel', nav_referrals: 'Mis referidos', nav_earnings: 'Ganancias',
      nav_partners: 'Socios invitados', nav_resources: 'Recursos', nav_settings: 'Configuración',
      sign_out: 'Cerrar sesión', questions: '¿Preguntas? Escriba a',
      admin_title: 'Administración del portal',
      admin_sub: 'El panel de oficina: cada socio, su estado, sus referidos, las comisiones y los materiales del programa — cada control conectado al mismo registro que usa el Desk.',
      admin_loading: 'Cargando la vista de oficina…',
      admin_partners: 'Socios', admin_active: 'Socios activos', admin_referrals: 'Referidos',
      admin_fees_earned: 'Comisiones generadas (todos los socios)', admin_fees_paid: 'Comisiones pagadas (todos los socios)',
      admin_col_partner: 'Socio', admin_col_signin: 'Acceso', admin_col_clients: 'Clientes',
      admin_col_fees: 'Comisiones generadas / pagadas', admin_username: 'Usuario',
      admin_pw_set: 'contraseña creada', admin_pw_unset: 'sin contraseña aún',
      admin_no_partners: 'Aún no hay registros de socios.', admin_no_referrals: 'Aún no hay referidos.',
      admin_col_business: 'Negocio', admin_col_stage: 'Etapa', admin_col_fee_status: 'Estado de la comisión',
      admin_tab_overview: 'Resumen', admin_tab_fees: 'Comisiones e ingresos', admin_materials: 'Materiales y fuentes',
      admin_recent: 'Referidos recientes', admin_view: 'Ver', admin_back_partners: '← Volver a socios', admin_back_referrals: '← Volver a referidos',
      admin_send_invite: 'Enviar correo de invitación', admin_mint_link: 'Crear enlace de activación', admin_mark_agreement: 'Marcar acuerdo firmado',
      admin_mark_nda: 'Marcar NDA firmado', admin_reset_pw: 'Enviar enlace de restablecimiento', admin_pause: 'Pausar', admin_resume: 'Reanudar',
      admin_revoke: 'Revocar', admin_reactivate: 'Reactivar', admin_delete: 'Eliminar', admin_copy_client: 'Copiar enlace de cliente', admin_copy_invite: 'Copiar enlace de invitación',
      admin_client_link: 'Enlace de cliente', admin_invite_link: 'Enlace de invitación', admin_evidence: 'Evidencia para el siguiente paso',
      admin_advance_to: 'Avanzar a', admin_stage_final: 'Etapa final alcanzada.', admin_advance_fee_to: 'Avanzar comisión a',
      admin_owner_gross: 'Ingreso bruto del propietario en la licencia cerrada ($)', admin_set_approved: 'Monto aprobado ($)',
      admin_save_amount: 'Guardar monto', admin_clear_amount: 'Borrar monto', admin_holds: 'Registros por enlace en espera de decisión',
      admin_credit: 'Acreditar al socio', admin_dismiss: 'Descartar', admin_download: 'Descargar',
      admin_fees_outstanding: 'Comisiones pendientes (todos los socios)', admin_fee_earned: 'Generadas', admin_fee_outstanding: 'Pendientes', admin_fee_paid: 'Pagadas',
      admin_done: 'Hecho — guardado.', admin_done_invite: 'Correo de invitación enviado.', admin_done_link: 'Enlace de activación creado — cópielo abajo.', admin_done_reset: 'Enlace de restablecimiento enviado.', admin_done_deleted: 'Socio eliminado.', admin_delete_confirm: '¿Eliminar este registro de socio? Esto no se puede deshacer.',
      admin_register_partner: 'Registrar socio', admin_register_hint: 'En un paso: el socio queda registrado y la invitación se envía desde info@iecincglobal.com en el mismo clic.',
      admin_register_submit: 'Registrar socio y enviar invitación', admin_register_cancel: 'Cancelar',
      admin_reg_name: 'Nombre del socio', admin_reg_company: 'Empresa', admin_reg_email: 'Correo', admin_reg_phone: 'Teléfono', admin_reg_type: 'Tipo de socio',
      admin_reg_street: 'Dirección comercial', admin_reg_city: 'Ciudad', admin_reg_state: 'Estado', admin_reg_zip: 'Código postal', admin_reg_website: 'Sitio web',
      admin_reg_notes: 'Notas para la oficina',
      admin_reg_company_t: 'Empresa — campos del canal', admin_reg_contact_t: 'Contacto principal', admin_reg_ac_t: 'Contacto adicional',
      admin_reg_lead_t: 'Origen del lead', admin_reg_iec_t: 'Registro IEC',
      admin_reg_industry: 'Industria', admin_reg_location: 'Ubicación', admin_reg_staff: 'Número de empleados', admin_reg_years: 'Años en el negocio',
      admin_reg_systems: 'Sistemas', admin_reg_next: 'Próximos pasos', admin_reg_title: 'Cargo',
      admin_reg_lead: 'Origen del lead', admin_reg_lead_details: 'Detalles del origen',
      admin_reg_ac_name: 'Nombre', admin_reg_ac_title: 'Cargo', admin_reg_ac_email: 'Correo', admin_reg_ac_phone: 'Teléfono',
      admin_review_none: 'Sin revisar', admin_review_pending: 'En espera de revisión', admin_reviewed: 'Revisado — listo para enviar',
      admin_pushed: 'Enviado al canal',
      admin_ds_title: 'Channel', admin_ds_review: 'Revisión del canal', admin_ds_mark_reviewed: 'Marcar revisado',
      admin_ds_copy_pack: 'Copiar registro del canal', admin_ds_open_link: 'Abrir enlace de referido del canal',
      admin_ds_ref_label: 'Enlace del deal en el canal', admin_ds_record_push: 'Registrar envío al canal',
      admin_ds_copied: 'Registro copiado — péguelo en el canal.',
      admin_ds_ref_hint: 'Pegue el enlace del deal del canal después del envío manual.',
      admin_ds_ref_required: 'Pegue primero el enlace del deal del canal.',
      admin_done_reviewed: 'Marcado revisado — listo para enviar.', admin_done_pushed: 'Envío al canal registrado.',
      admin_pending_review: 'Revisiones pendientes',
      admin_done_registered: 'Socio registrado — correo de invitación enviado.', admin_registered_no_email: 'Socio registrado, pero el correo de invitación falló — use Enviar correo de invitación en el registro para reintentarlo.',
      admin_action_failed: 'Esa acción no se completó',
      ds_title: 'Coincidencia externa', ds_mirror_state: 'Espejo externo', ds_state_awaiting: 'En espera de revisión', ds_state_reviewed: 'Revisado', ds_state_pushed: 'Enviado', ds_state_failed: 'Envío fallido',
      ds_review: 'Marcar como revisado', ds_push: 'Enviar', ds_fail: 'Marcar envío fallido', ds_fail_reason: 'Motivo (opcional)', ds_push_ref: 'Referencia externa (opcional)',
      ds_push_note: 'La oficina completa el registro externo mediante el enlace de referencia de IEC (el sistema externo no tiene API — nada se escribe automáticamente); este clic registra el envío.',
      ds_bpc_note: 'Boston Pain Center nunca se refleja externamente.',
      ds_deal_amount: 'Monto del trato', ds_stage: 'Etapa externa', ds_stage_reading: 'Equivalente externo (lectura de IEC)', ds_stage_recorded: 'Etapa externa (registrada externamente)', ds_lock_note: 'Bloqueado: el DCSA está firmado',
      ds_rep: 'Representante externo', ds_lead_source: 'Fuente del cliente potencial', ds_lead_details: 'Detalles de la fuente', ds_seller_contacts: 'Contactos del vendedor', ds_main: 'Principal',
      ds_website: 'Sitio web', ds_next_steps: 'Próximos pasos', ds_industry: 'Industria', ds_location: 'Ubicación', ds_staff: 'Personal', ds_years: 'Años en el negocio', ds_systems: 'Sistemas',
      ds_dcsa_status: 'Estado del DCSA', ds_manifest_status: 'Estado del manifiesto', ds_recordings: 'Grabaciones', ds_activity: 'Historial de actividad',
      ds_in_external: 'Reflejado', ds_awaiting_review: 'En espera de revisión',
      fc_title: 'Pronóstico', fc_pipeline: 'Valor proyectado de la cartera', fc_fees: 'Comisiones proyectadas',
      fc_by_partner: 'Pronóstico por socio', fc_by_stage: 'Cartera por etapa',
      fc_note: 'Proyectado — estimado de la oficina según el valor esperado de cada referido. No son comisiones generadas.',
      fc_with_value: 'con valor esperado', fc_no_value: 'Sin valor esperado aún', fc_referrals: 'Referidos',
      fc_expected: 'Valor esperado ($)', fc_projected_fee: 'Comisión proyectada',
      fc_save_expected: 'Guardar valor esperado', fc_clear_expected: 'Borrar',
      fc_show_all: 'Mostrar todo', fc_filtered: 'Filtrado',
      fc_partner_referrals: 'Referidos de este socio', fc_no_partner_referrals: 'Aún no hay referidos para este socio.',
      fc_forecast: 'Pronóstico',
      ds_change_title: 'Correcciones solicitadas', ds_change_none: 'No hay correcciones solicitadas.', ds_change_field: 'Campo', ds_change_value: 'Nuevo valor', ds_change_requested: 'Solicitado', ds_change_apply: 'Aplicar', ds_change_reject: 'Rechazar',
      ds_field_website: 'Sitio web', ds_field_businessCity: 'Ciudad', ds_field_businessState: 'Estado', ds_field_locations: 'Ubicaciones', ds_field_employees: 'Empleados', ds_field_systems: 'Sistemas', ds_field_yearsRecords: 'Años de registros',
      welcome: 'Bienvenido', status: 'Estado',
      agreement: 'Acuerdo de Referidos', nda: 'NDA', signed: 'firmado', pending: 'pendiente',
      frozen_paused: 'Su portal está en pausa. Esta es una vista de solo lectura de sus clientes: nada puede agregarse ni cambiarse durante la pausa.',
      frozen_revoked: 'Su asociación está revocada. Esta es una vista congelada y de solo lectura de sus clientes: nada puede agregarse ni cambiarse, y los pasos de sus clientes no avanzan.',
      fast_start: 'Su inicio rápido', next_step: 'Siguiente paso', fs_agreement: 'Acepte su acuerdo', fs_link: 'Copie su enlace de cliente',
      fs_education: 'Asista a una sesión de educación para socios', fs_payouts: 'Configure sus pagos',
      stat_referrals: 'Referidos', stat_payable: 'Por pagar', stat_paid: 'Pagado', stat_projected: 'Proyectado',
      your_client_link: 'Su enlace de cliente',
      link_expl: 'Envíe este enlace de IEC a un propietario de negocio que usted presente. Abre su página personal de registro de IEC: el propietario registra su empresa y completa el breve cuestionario de solo conteos, y el cliente se acredita a usted. El enlace sigue siendo suyo mientras su asociación esté activa; si su portal se pausa o se revoca, los registros que lleguen por él quedan retenidos para revisión de IEC.',
      your_link: 'Su enlace', copy_link: 'Copiar el enlace', link_copied: 'Enlace copiado.',
      copy_hint: 'Seleccione el texto y cópielo manualmente.',
      qr_hint: 'Los propietarios también pueden escanear este código para abrir su página de registro.',
      email_template: 'Correo listo para enviar: cópielo en su propio correo, ajuste lo que desee antes del enlace y envíelo desde su dirección',
      copy_email: 'Copiar el correo', email_copied: 'Correo copiado: péguelo en su propio correo.',
      edu_highlights: 'Empiece a aprender', edu_film_t: 'La película del Programa de Socios (3 minutos)',
      edu_film_d: 'Cómo funciona el programa, qué hace un socio y cómo se ganan las comisiones.',
      edu_webinar_t: 'Seminario web de educación para socios', edu_webinar_d: 'El recorrido completo: su rol, su portal, solo conteos, y el proceso desde la presentación hasta la licencia cerrada.',
      edu_guides_t: 'Guías y materiales para compartir', edu_guides_d: 'Las guías, guiones y plantillas de IEC para socios, en la sección Recursos.',
      watch: 'Ver', open_resources: 'Abrir Recursos',
      referrals_title: 'Mis referidos', referrals_sub: 'Solo sus empresas: la etapa de cada una, su línea de tiempo y el monto que IEC ha aprobado.',
      col_business: 'Empresa', col_type: 'Tipo', col_stage: 'Etapa', col_contact: 'Contacto', col_date: 'Fecha', col_approved: 'Monto aprobado', col_fee: 'Su comisión',
      no_clients: 'Aún no tiene clientes: agregue el primero.', add_client: 'Agregar un cliente',
      back_referrals: '← Volver a mis referidos',
      stage_progress: 'Progreso', timeline: 'Línea de tiempo: cada paso, con fecha',
      amount_approved: 'Monto aprobado por IEC', amount_pending: 'IEC aún no ha aprobado un monto para este cliente. El monto aprobado aparece aquí en el momento en que IEC lo aprueba: IEC nunca estima uno por adelantado.',
      your_fee: 'Su comisión por este cliente',
      fee_none: 'Aún no hay comisión: su comisión se fija cuando se cierra la primera licencia de este cliente.',
      fee_line: 'Monto bruto del propietario {gross} · su comisión {fee}',
      fee_paid_on: ' · pagada el {date}', fee_due: ' · pagadera dentro de los 15 días posteriores al pago a IEC',
      profile: 'Perfil del cliente', answers: 'Respuestas del cuestionario (solo conteos)',
      no_answers: 'Aún no hay respuestas registradas: aparecen aquí cuando se responde el cuestionario.',
      owner_contact: 'Contacto del propietario', business_type: 'Tipo de negocio', registered_through: 'Registrado mediante',
      through_link: 'Su enlace de cliente', through_you: 'Usted registró este cliente',
      location: 'Ubicación', locations: 'Ubicaciones', employees: 'Empleados a tiempo completo', desk_staff: 'Personal de escritorio local',
      systems: 'Sistemas', years_records: 'Años de registros', added_on: 'Agregado',
      send_q: 'Envíe el cuestionario al propietario y luego registre que lo envió:',
      open_q: 'Abrir el cuestionario del cliente', i_sent_q: 'Envié el cuestionario',
      q_ref: 'Envío del cuestionario en registro: {ref}',
      step_record_fail: 'Ese paso no pudo registrarse: inténtelo de nuevo.',
      qual_title: 'Primero, una verificación rápida de calificación',
      qual_expl: 'Este programa comienza con 20 o más personas de personal de escritorio local (el personal remoto y offshore cuenta). Los negocios de salud, legal, contabilidad, energía e ingeniería califican con cualquier cantidad de personal.',
      qual_band: '¿Cuánto personal de escritorio local tiene el negocio en nómina?',
      qual_industry: '¿Qué tipo de negocio es?',
      band_under: 'Menos de 20', band_2034: '20–34', band_3575: '35–75', band_76200: '76–200', band_over: 'Más de 200',
      qual_continue: 'Continuar', qual_fail: 'Este negocio aún no califica: el programa comienza con 20 o más personas de personal de escritorio local para este tipo de negocio. Cuando su equipo de escritorio llegue a 20 o más, podrá registrarlo aquí.',
      add_expl: 'Agregue a un propietario de negocio que usted presenta al programa de licencias de datos de IEC. Un cliente solo puede ser registrado por un socio: el primero en registrarlo gana; si la empresa ya está registrada, su registro será rechazado sin nombrar a nadie. Solo conteos: totales y distribuciones, nunca registros individuales, nunca información de pacientes o clientes.',
      f_business: 'Nombre legal de la empresa', f_owner: 'Nombre del contacto propietario', f_email: 'Correo del contacto propietario',
      f_locations: 'Ubicaciones (cantidad)', f_employees: 'Empleados a tiempo completo', f_systems: 'Sistemas que usan (nombres)',
      f_years: 'Años de registros', add_this: 'Agregar este cliente', adding: 'Agregando su cliente…',
      added_ok: 'Cliente agregado. Abra el cliente abajo para enviar el cuestionario.',
      err_nda: 'Complete primero ambas firmas: los clientes se abren cuando IEC las registra.',
      err_already: 'Esta empresa ya está registrada. Un cliente solo puede ser registrado por un socio.',
      err_identifier: 'Una de las respuestas contiene un correo, un teléfono o un número de identificación. Solo conteos: quítelo y guarde de nuevo. No se guardó nada.',
      err_session: 'Su sesión terminó: inicie sesión de nuevo con su nombre de usuario y contraseña.',
      err_fields: 'Revise los campos e inténtelo de nuevo.', err_generic: 'Algo salió mal: inténtelo de nuevo.',
      q_title: 'Información del cliente: el cuestionario de solo conteos',
      q_expl: 'Responda con el propietario lo que ya sabe; lo que quede en blanco puede completarlo el propietario en el propio cuestionario. Solo conteos: una respuesta con un correo, un teléfono o un número de identificación será rechazada y no se guardará nada.',
      earnings_title: 'Ganancias', earnings_sub: 'Sus comisiones por referidos: proyectadas solo desde montos aprobados por IEC, por pagar cuando se ganan, pagadas cuando IEC le paga.',
      e_projected_n: 'Comisiones sobre montos que IEC ha aprobado, licencias aún no cerradas', e_payable_n: 'Ganado y pendiente de pago', e_paid_n: 'Pagado a usted', e_earned: 'Ganado hasta la fecha',
      schedule_title: 'Su escala de comisiones por referidos', schedule_adopted: 'Escala adoptada',
      schedule_fine: 'Su comisión es el 3% de los primeros $250,000 del monto bruto del propietario en la primera licencia cerrada de un cliente — el bruto que recibe el propietario — más el 1% del bruto del propietario por encima de $250,000, sin tope. Se paga una vez por cliente, solo en su primera licencia cerrada (las renovaciones no generan comisión), dentro de los 15 días posteriores al pago a IEC. La comisión la paga IEC y nunca se deduce de ningún monto pagadero al propietario.',
      col_gross: 'Monto bruto del propietario — primera licencia cerrada',
      payout_title: 'Cómo cobra', payout_set: 'Sus pagos están configurados: {method} · cuenta terminada en {last4}.',
      payout_notset: 'Sus pagos aún no están configurados. Agregue su método de pago en Configuración para que IEC pueda pagarle sus comisiones sin demora.',
      method_wire: 'Transferencia bancaria', method_check: 'Cheque', go_settings: 'Abrir Configuración',
      tax_title: 'Formulario fiscal — W-9 / W-8BEN', tax_on: 'Formulario fiscal en archivo — {type}, subido el {date}. Para reemplazarlo, suba uno nuevo.',
      tax_off: 'IEC necesita su formulario fiscal antes de poder pagar su primera comisión. Suba su W-9 completo (o el W-8BEN, si es el formulario que le aplica): PDF, PNG o JPG, hasta 10 MB. IEC lo guarda en archivo con su registro de pagos.',
      tax_type: 'Tipo de formulario', tax_upload: 'Subir formulario fiscal', tax_uploading: 'Subiendo…', tax_ok: 'Su formulario fiscal está en archivo con IEC.', tax_fail: 'Ese archivo no pudo subirse: use un PDF, PNG o JPG de menos de 10 MB e inténtelo de nuevo.',
      agr_accepted_line: 'Acuerdo aceptado — versión {version}, {when}.',
      agr_email_note: 'Recibir el acuerdo por correo electrónico no cuenta como aceptación: la aceptación ocurre aquí, en su portal, e IEC registra la versión y la hora exacta.',
      agr_status_office: 'Acuerdo: firmado — registrado por la oficina de IEC el {when}.',
      doc_view_agreement: 'Ver el acuerdo', doc_view_cnda: 'Ver el CNDA', doc_download_pdf: 'Descargar PDF',
      doc_back: 'Volver', doc_your_copy: 'Su copia firmada',
      doc_agr_heading: 'Acuerdo de Referidos de IEC', doc_cnda_heading: 'Acuerdo de Confidencialidad (CNDA)',
      doc_load_fail: 'Este documento no pudo cargarse: inténtelo de nuevo.',
      doc_ndaline: 'NDA: firmado — registrado por IEC.',
      nda_accepted_line: 'CNDA firmado en el portal — registrado el {when}.',
      downloads: 'Descargas', dl_plan: 'Descargar resumen del plan (PDF)', dl_csv: 'Descargar ganancias (CSV)',
      partners_title: 'Socios invitados', partners_sub: 'Los socios que usted invitó personalmente a IEC. El programa de IEC es directo: usted ve solo a sus propios invitados — sin niveles, sin red, y ningún socio ve jamás las ganancias de otro.',
      your_invite_link: 'Su enlace de invitación', invite_expl: 'Envíe este enlace a alguien que debería convertirse en socio de IEC. Su solicitud llega conectada a usted, y aparece en su lista abajo cuando pide acceso.',
      invite_message: 'Mensaje de invitación listo: cópielo en su propio correo o mensaje',
      copy_message: 'Copiar el mensaje', message_copied: 'Mensaje copiado.',
      col_partner: 'Socio', col_company: 'Empresa', col_joined: 'Solicitado',
      no_invited: 'Aún no ha invitado a ningún socio: envíe su enlace de invitación al primero.',
      resources_title: 'Recursos', resources_sub: 'Su biblioteca de educación de IEC: todo con la marca IEC, Inc., producido por IEC para sus socios.',
      res_getting_started: 'Primeros pasos', res_webinars: 'Seminarios web', res_guides: 'Guías y materiales para compartir', res_brand: 'Descargas de marca',
      slot_in_production: 'En producción: IEC está preparando este material; aparecerá aquí cuando se publique.',
      res_how_t: 'Cómo funciona el licenciamiento', res_how_d: 'La explicación para propietarios sobre el licenciamiento de datos: qué es, qué no es, y cómo se cierra una licencia.',
      res_firstweek_t: 'Su primera semana', res_firstweek_d: 'Copie su enlace de cliente. Envíelo a dos propietarios que conoce. Registre una empresa usted mismo. Asista a la sesión de educación para socios. Configure sus pagos.',
      res_owner_webinar_t: 'El seminario web para propietarios', res_owner_webinar_d: 'El seminario de IEC sobre licenciamiento de datos para propietarios de negocios: compártalo con propietarios que quieran el panorama completo antes de registrarse.',
      res_logo_t: 'Paquete del logotipo de IEC', res_logo_d: 'El logotipo de IEC, Inc. para sus materiales de socio: úselo tal como se entrega; la marca IEC nunca se altera.',
      dl_logo: 'Descargar el logotipo de IEC',
      settings_title: 'Configuración', settings_sub: 'Su perfil, su correo de IEC y cómo IEC le paga.',
      s_profile: 'Perfil', s_company: 'Empresa', s_phone: 'Móvil / teléfono', s_street: 'Dirección', s_city: 'Ciudad', s_state: 'Estado', s_zip: 'Código postal',
      s_website: 'Sitio web', s_save: 'Guardar perfil', s_saved: 'Perfil guardado.',
      s_identity: 'Su nombre y su correo de ingreso son su identidad de registro: coinciden con su acuerdo firmado y no cambian aquí. Escriba a info@iecincglobal.com si alguno necesita corrección.',
      s_iec_email: 'Su correo de IEC', s_iec_email_expl: 'IEC asigna y provisiona su buzón del programa: usted solo lo recibe. Úselo para asuntos del programa; ingrese por el webmail de IEC o agréguelo a su aplicación de correo. IEC suspende el buzón si una asociación se pausa o se revoca.',
      assigned_by: 'Asignado por IEC',
      s_payout: 'Configuración de pagos', s_method: 'Método de pago', s_last4: 'Últimos 4 dígitos de la cuenta',
      s_last4_hint: 'Solo los últimos 4 dígitos: nunca ingrese un número de cuenta completo aquí. IEC confirma los datos completos de pago directamente con usted.',
      s_save_payout: 'Guardar configuración de pagos', s_payout_saved: 'Configuración de pagos guardada.',
      front_hero_k: 'IEC, Inc. · Portal de Socios',
      front_hero_t: 'El Portal de Socios de IEC',
      front_hero_p: 'El portal privado para los socios de IEC: registre las empresas que presenta, siga a cada una durante el proceso y controle sus comisiones por referidos. Todo aquí es IEC, Inc.: los socios trabajan directamente con IEC.',
      front_enter_t: 'Ingrese a su portal',
      front_enter_p: 'Su portal es personal: inicie sesión abajo con el nombre de usuario y la contraseña que usted creó — el acceso dura 30 días. ¿Es su primera vez? Su primer acceso se abre con el enlace de activación único de su invitación, cuando ambas firmas estén registradas: el Acuerdo de Referidos y el NDA.',
      front_enter_p2: '¿Perdió su enlace de invitación o nunca lo recibió? Escriba a info@iecincglobal.com y IEC se lo reemitirá.',
      signin_t: 'Iniciar sesión',
      signin_p: 'Inicie sesión con su nombre de usuario y contraseña. ¿Es su primera vez? Use el enlace de activación de su invitación: funciona una sola vez y lo guía por el registro y sus firmas.',
      signin_label: 'Código de activación o enlace completo de acceso',
      signin_btn: 'Ingresar a mi portal',
      signin_working: 'Ingresando…',
      signin_failed: 'Ese código o enlace no funcionó: puede haber vencido o ya haberse usado. Escriba a info@iecincglobal.com y IEC le reemitirá su enlace de acceso.',
      signin_first: 'Su enlace de acceso es válido. Primero vienen el registro y sus pasos de firma: su portal se abre en cuanto ambas firmas estén registradas.',
      li_user: 'Nombre de usuario', li_pass: 'Contraseña',
      li_failed: 'Ese nombre de usuario o contraseña no funcionó: verifique ambos e inténtelo de nuevo.',
      show_pw: 'Mostrar contraseña', hide_pw: 'Ocultar contraseña',
      passkey_btn: 'Ingresar con clave de acceso (rostro / huella)',
      passkey_hint: '¿Aún no tiene clave de acceso? Ingrese con su contraseña y configúrela en Configuración.',
      passkey_failed: 'Esa clave de acceso no funcionó: ingrese con su nombre de usuario y contraseña.',
      passkey_unsupported: 'El ingreso con clave de acceso necesita un navegador con Face ID, huella o PIN del dispositivo. Su contraseña sigue funcionando.',
      passkey_setup_t: 'Ingreso con clave de acceso',
      passkey_setup_p: 'Agregue una clave de acceso con Face ID, huella o PIN del dispositivo para este portal. Su contraseña queda como alternativa.',
      passkey_setup_btn: 'Configurar una clave de acceso en este dispositivo',
      passkey_setup_ok: 'Clave de acceso configurada. La próxima vez ingrese con Face ID, huella o el PIN de su dispositivo.',
      ft_t: '¿Es su primera vez?',
      ft_p: 'Use el enlace de activación de su invitación: funciona una sola vez y lo guía por el registro, su nombre de usuario y contraseña, y sus firmas. Después de esa primera visita, usted inicia sesión con su nombre de usuario y contraseña.',
      ft_btn: 'Continuar con mi enlace de activación',
      forgot_link: '¿Olvidó su contraseña?',
      forgot_p: 'Ingrese el correo de su registro de socio y le enviaremos un enlace para restablecer su contraseña. El enlace funciona una sola vez y vence en una hora. (¿Aún no tiene contraseña? Use «¿Olvidó su enlace de acceso?» abajo.)',
      forgot_label: 'Correo de su registro de socio',
      forgot_btn: 'Enviarme un enlace de restablecimiento',
      forgot_working: 'Enviando…',
      forgot_sent: 'Si ese correo coincide con un registro de socio con contraseña, un enlace de restablecimiento va en camino. Revise su bandeja de entrada: el enlace funciona una sola vez y vence en una hora.',
      recover_link: '¿Olvidó su enlace de acceso?',
      recover_p: '¿Es su primera vez, o perdió el enlace de activación de su invitación? Ingrese el correo de su registro de socio y le enviaremos un enlace de acceso nuevo. Un enlace nuevo reemplaza cualquier enlace que le hayamos enviado antes.',
      recover_label: 'Correo de su registro de socio',
      recover_btn: 'Enviarme un enlace nuevo',
      recover_working: 'Enviando…',
      recover_sent: 'Si ese correo coincide con un registro de socio activo, un enlace de acceso nuevo va en camino. Revise su bandeja de entrada: el enlace funciona una sola vez.',
      reg_t: 'Regístrese con IEC',
      reg_type_t: '¿Cómo se registra?',
      reg_type_p: 'Elija el registro que le corresponde: IEC guarda su elección en su registro de socio.',
      reg_individual: 'Como persona individual', reg_individual_d: 'Usted personalmente es el socio: su nombre legal completo es su registro.',
      reg_company: 'Como empresa', reg_company_d: 'Su empresa es el socio registrado, y usted es su persona de contacto.',
      reg_app_t: 'Su solicitud de registro',
      reg_app_p: 'Confirme sus datos: lo que IEC ya tiene está completado por usted. Su correo es su identidad de registro y no cambia aquí.',
      f_legal_name: 'Su nombre legal completo', f_contact: 'Persona de contacto: nombre legal completo', f_company_legal: 'Nombre legal de la empresa',
      reg_continue: 'Continuar', reg_fail: 'Ese paso no se pudo guardar: verifique los campos e inténtelo de nuevo.',
      cred_t: 'Cree su nombre de usuario y contraseña',
      cred_p: 'Así iniciará sesión de ahora en adelante. Elija un nombre de usuario y una contraseña de al menos 12 caracteres.',
      cred_user: 'Elija un nombre de usuario', cred_user_hint: 'De 3 a 40 caracteres: letras, números, puntos, guiones o guiones bajos.',
      cred_pass: 'Cree una contraseña', cred_pass2: 'Escriba la contraseña de nuevo',
      cred_btn: 'Guardar y continuar', cred_match: 'Las dos contraseñas no coinciden.', cred_weak: 'Su contraseña necesita al menos 12 caracteres.',
      cred_gate_t: 'Un paso antes de su panel',
      cred_gate_p: 'Su asociación está activa. Cree el nombre de usuario y la contraseña con los que iniciará sesión de ahora en adelante: luego se abre su panel.',
      cred_gate_btn: 'Guardar y abrir mi panel',
      reset_t: 'Restablezca su contraseña',
      reset_p: 'Elija una contraseña nueva, de al menos 12 caracteres. Al guardarla se cierran las sesiones de su portal en todos los demás dispositivos.',
      reset_new: 'Contraseña nueva', reset_btn: 'Guardar mi contraseña nueva',
      reset_ok: 'Su contraseña está guardada.', reset_go: 'Ir a iniciar sesión',
      reset_fail: 'Ese enlace de restablecimiento no funcionó: puede haber vencido o ya haberse usado. Pida uno nuevo desde la página de inicio de sesión.',
      pointer_new: '¿Nuevo en IEC?',
      pointer_link: 'Solicite acceso en la página del Portal de Socios',
      front_req_t: 'Solicitar acceso',
      front_req_p: '¿Aún no es socio? Solicite acceso abajo. IEC revisa cada solicitud; la firma del acuerdo y del NDA viene antes de que se abra cualquier acceso.',
      invited_by_line: 'Usted fue invitado por {name} ({company}). Su solicitud llega conectada a quien lo invitó.',
      join_title: 'Únase como socio de IEC',
      su_name: 'Su nombre legal completo', su_company: 'Su empresa', su_email: 'Correo', su_phone: 'Teléfono',
      su_type: '¿Qué lo describe mejor?', su_street: 'Dirección comercial', su_city: 'Ciudad', su_state: 'Estado', su_zip: 'Código postal',
      su_website: 'Sitio web', su_heard: '¿Cómo supo de IEC?', su_notes: '¿Algo que IEC debería saber?',
      su_send: 'Enviar la solicitud', su_sending: 'Enviando…',
      su_ok: 'Gracias: su solicitud está con IEC. El siguiente paso es firmar: IEC le enviará su Acuerdo de Referidos y el NDA, y su portal se abre cuando ambas firmas estén registradas.',
      su_dup: 'Este correo ya está registrado en el programa de socios de IEC. Si es usted, escriba a info@iecincglobal.com y lo resolvemos desde ahí.',
      agr_title: 'Un paso antes de que su portal se abra',
      agr_expl: 'Su enlace de activación es válido. El Acuerdo de Referidos de IEC a continuación es su paso de firma: léalo completo, escriba su nombre legal completo exactamente como aparece en su registro de invitación, y acepte. IEC registra su aceptación — nombre, hora y la versión del acuerdo — como su firma.',
      agr_for: 'Acuerdo para {name} · {company}',
      agr_status_signed: 'Acuerdo aceptado — versión {version}, registrado el {when}.',
      agr_typed: 'Escriba su nombre legal completo', agr_accept: 'He leído el acuerdo y lo acepto: esta es mi firma',
      agr_sign_btn: 'Aceptar y firmar', agr_name_mismatch: 'Escriba su nombre legal completo exactamente como aparece en su registro de invitación.',
      agr_fail: 'Esa aceptación no pudo registrarse: inténtelo de nuevo.',
      nda_step_t: 'El paso de confidencialidad',
      nda_step_p: 'Queda una firma: el acuerdo de confidencialidad (CNDA) de IEC. Léalo completo a continuación, escriba su nombre legal completo exactamente como aparece en su registro de invitación, y firme. IEC registra su firma — nombre, hora y la versión del CNDA — y su portal se abre con este mismo enlace de activación.',
      nda_open: 'Abrir el NDA para firmar',
      nda_typed: 'Escriba su nombre legal completo', nda_accept: 'He leído el acuerdo de confidencialidad y lo firmo: esta es mi firma',
      nda_sign_btn: 'Firmar el CNDA', nda_name_mismatch: 'Escriba su nombre legal completo exactamente como aparece en su registro de invitación.',
      nda_fail: 'Esa firma no pudo registrarse: inténtelo de nuevo.',
      nda_email_note: 'Recibir el CNDA por correo electrónico no cuenta como firma: la firma ocurre aquí, en su portal, e IEC registra la versión y la hora exacta.',
      agr_done_t: 'Ambas firmas están registradas',
      agr_done_p: 'Su acuerdo y su NDA están registrados. Abra su portal:',
      agr_open_btn: 'Abrir mi portal',
      demo_ribbon: 'Vista previa — datos de muestra (socio de prueba TEST AUDIT). Nada de esto se guarda.',
      demo_blocked: 'Solo vista previa: datos de muestra, nada se guarda.',
      stage_added: 'Agregado', stage_questionnaire_sent: 'Cuestionario enviado', stage_questionnaire_answered: 'Cuestionario respondido',
      stage_assessment_done: 'Evaluación realizada', stage_cnda_sent: 'NDA enviado', stage_cnda_signed: 'NDA firmado',
      stage_ready_to_register: 'Listo para registrar', stage_registered: 'Registrado',
      stage_intake_review: 'Revisión de ingreso de datos', stage_valuation_packaging: 'Valoración y empaquetado',
      stage_presented: 'Presentado', stage_buyer_diligence: 'Diligencia', stage_offer_received: 'Oferta recibida',
      stage_negotiating_terms: 'Negociación de términos', stage_license_sent: 'Licencia enviada', stage_license_signed: 'Licencia firmada',
      stage_data_delivery: 'Entrega de datos', stage_acceptance_review: 'Revisión de aceptación', stage_awaiting_payment: 'En espera de pago',
      stage_deal_closed: 'Acuerdo cerrado', stage_fee_earned: 'Comisión ganada', stage_fee_paid: 'Comisión pagada',
      ind_home_health: 'Salud en el hogar', ind_physical_therapy: 'Fisioterapia', ind_medical_practice: 'Práctica médica',
      ind_pharmacy: 'Farmacia', ind_gas_convenience: 'Gasolina / conveniencia', ind_general_business: 'Negocio general'
    }
  };
  function t(k) { return (T[LANG] && T[LANG][k]) || T.en[k] || k; }
  function tf(k, vars) {
    var s = t(k);
    for (var key in vars) s = s.replace('{' + key + '}', vars[key]);
    return s;
  }

  var STAGES = ['added', 'questionnaire_sent', 'questionnaire_answered', 'assessment_done', 'cnda_sent', 'cnda_signed',
    'ready_to_register', 'registered', 'intake_review', 'valuation_packaging', 'presented', 'buyer_diligence',
    'offer_received', 'negotiating_terms', 'license_sent', 'license_signed', 'data_delivery', 'acceptance_review',
    'awaiting_payment', 'deal_closed', 'fee_earned', 'fee_paid'];
  function stageLabel(s) { return t('stage_' + s) || s; }
  var INDUSTRIES = ['home-health', 'physical-therapy', 'medical-practice', 'pharmacy', 'gas-convenience', 'general-business'];
  function indLabel(i) { return t('ind_' + String(i).replace(/-/g, '_')) || i; }
  var BANDS = ['under-20', '20-34', '35-75', '76-200', 'over-200'];
  function bandLabel(b) {
    return { 'under-20': t('band_under'), '20-34': t('band_2034'), '35-75': t('band_3575'), '76-200': t('band_76200'), 'over-200': t('band_over') }[b] || b;
  }
  var EXEMPT = ['home-health', 'physical-therapy', 'medical-practice', 'pharmacy'];

  /* ------------------- demo fixture ------------------- */
  /* Sample dataset for ?demo=1 — the TEST AUDIT test partner and
     clearly synthetic clients. Mirrors the `me` payload shape. */
  var DEMO_QR = '<svg xmlns="http://www.w3.org/2000/svg" width="185" height="185" viewBox="0 0 185 185" role="img" aria-label="QR code"><rect width="185" height="185" fill="#FFFFFF"/><path d="M20 20h5v5h-5zM25 20h5v5h-5zM30 20h5v5h-5zM35 20h5v5h-5zM40 20h5v5h-5zM45 20h5v5h-5zM50 20h5v5h-5zM60 20h5v5h-5zM70 20h5v5h-5zM75 20h5v5h-5zM85 20h5v5h-5zM90 20h5v5h-5zM95 20h5v5h-5zM110 20h5v5h-5zM130 20h5v5h-5zM135 20h5v5h-5zM140 20h5v5h-5zM145 20h5v5h-5zM150 20h5v5h-5zM155 20h5v5h-5zM160 20h5v5h-5zM20 25h5v5h-5zM50 25h5v5h-5zM65 25h5v5h-5zM70 25h5v5h-5zM80 25h5v5h-5zM95 25h5v5h-5zM105 25h5v5h-5zM110 25h5v5h-5zM120 25h5v5h-5zM130 25h5v5h-5zM160 25h5v5h-5zM20 30h5v5h-5zM30 30h5v5h-5zM35 30h5v5h-5zM40 30h5v5h-5zM50 30h5v5h-5zM60 30h5v5h-5zM70 30h5v5h-5zM80 30h5v5h-5zM85 30h5v5h-5zM105 30h5v5h-5zM120 30h5v5h-5zM130 30h5v5h-5zM140 30h5v5h-5zM145 30h5v5h-5zM150 30h5v5h-5zM160 30h5v5h-5zM20 35h5v5h-5zM30 35h5v5h-5zM35 35h5v5h-5zM40 35h5v5h-5zM50 35h5v5h-5zM70 35h5v5h-5zM95 35h5v5h-5zM105 35h5v5h-5zM110 35h5v5h-5zM130 35h5v5h-5zM140 35h5v5h-5zM145 35h5v5h-5zM150 35h5v5h-5zM160 35h5v5h-5zM20 40h5v5h-5zM30 40h5v5h-5zM35 40h5v5h-5zM40 40h5v5h-5zM50 40h5v5h-5zM70 40h5v5h-5zM80 40h5v5h-5zM95 40h5v5h-5zM100 40h5v5h-5zM110 40h5v5h-5zM130 40h5v5h-5zM140 40h5v5h-5zM145 40h5v5h-5zM150 40h5v5h-5zM160 40h5v5h-5zM20 45h5v5h-5zM50 45h5v5h-5zM60 45h5v5h-5zM65 45h5v5h-5zM70 45h5v5h-5zM75 45h5v5h-5zM85 45h5v5h-5zM90 45h5v5h-5zM110 45h5v5h-5zM130 45h5v5h-5zM160 45h5v5h-5zM20 50h5v5h-5zM25 50h5v5h-5zM30 50h5v5h-5zM35 50h5v5h-5zM40 50h5v5h-5zM45 50h5v5h-5zM50 50h5v5h-5zM60 50h5v5h-5zM70 50h5v5h-5zM80 50h5v5h-5zM90 50h5v5h-5zM100 50h5v5h-5zM110 50h5v5h-5zM120 50h5v5h-5zM130 50h5v5h-5zM135 50h5v5h-5zM140 50h5v5h-5zM145 50h5v5h-5zM150 50h5v5h-5zM155 50h5v5h-5zM160 50h5v5h-5zM65 55h5v5h-5zM70 55h5v5h-5zM75 55h5v5h-5zM85 55h5v5h-5zM110 55h5v5h-5zM115 55h5v5h-5zM120 55h5v5h-5zM20 60h5v5h-5zM30 60h5v5h-5zM50 60h5v5h-5zM55 60h5v5h-5zM70 60h5v5h-5zM75 60h5v5h-5zM85 60h5v5h-5zM95 60h5v5h-5zM110 60h5v5h-5zM120 60h5v5h-5zM135 60h5v5h-5zM150 60h5v5h-5zM160 60h5v5h-5zM30 65h5v5h-5zM35 65h5v5h-5zM40 65h5v5h-5zM45 65h5v5h-5zM60 65h5v5h-5zM70 65h5v5h-5zM80 65h5v5h-5zM100 65h5v5h-5zM105 65h5v5h-5zM115 65h5v5h-5zM130 65h5v5h-5zM135 65h5v5h-5zM155 65h5v5h-5zM160 65h5v5h-5zM30 70h5v5h-5zM35 70h5v5h-5zM40 70h5v5h-5zM50 70h5v5h-5zM60 70h5v5h-5zM65 70h5v5h-5zM75 70h5v5h-5zM80 70h5v5h-5zM85 70h5v5h-5zM90 70h5v5h-5zM95 70h5v5h-5zM100 70h5v5h-5zM115 70h5v5h-5zM120 70h5v5h-5zM140 70h5v5h-5zM145 70h5v5h-5zM150 70h5v5h-5zM160 70h5v5h-5zM25 75h5v5h-5zM35 75h5v5h-5zM40 75h5v5h-5zM45 75h5v5h-5zM65 75h5v5h-5zM75 75h5v5h-5zM90 75h5v5h-5zM110 75h5v5h-5zM120 75h5v5h-5zM130 75h5v5h-5zM140 75h5v5h-5zM145 75h5v5h-5zM25 80h5v5h-5zM30 80h5v5h-5zM40 80h5v5h-5zM45 80h5v5h-5zM50 80h5v5h-5zM55 80h5v5h-5zM65 80h5v5h-5zM75 80h5v5h-5zM85 80h5v5h-5zM90 80h5v5h-5zM100 80h5v5h-5zM120 80h5v5h-5zM130 80h5v5h-5zM135 80h5v5h-5zM160 80h5v5h-5zM35 85h5v5h-5zM60 85h5v5h-5zM65 85h5v5h-5zM80 85h5v5h-5zM85 85h5v5h-5zM90 85h5v5h-5zM100 85h5v5h-5zM110 85h5v5h-5zM115 85h5v5h-5zM120 85h5v5h-5zM130 85h5v5h-5zM135 85h5v5h-5zM155 85h5v5h-5zM160 85h5v5h-5zM20 90h5v5h-5zM25 90h5v5h-5zM35 90h5v5h-5zM40 90h5v5h-5zM45 90h5v5h-5zM50 90h5v5h-5zM60 90h5v5h-5zM65 90h5v5h-5zM95 90h5v5h-5zM110 90h5v5h-5zM115 90h5v5h-5zM125 90h5v5h-5zM130 90h5v5h-5zM160 90h5v5h-5zM25 95h5v5h-5zM30 95h5v5h-5zM35 95h5v5h-5zM40 95h5v5h-5zM45 95h5v5h-5zM55 95h5v5h-5zM70 95h5v5h-5zM75 95h5v5h-5zM85 95h5v5h-5zM125 95h5v5h-5zM130 95h5v5h-5zM20 100h5v5h-5zM25 100h5v5h-5zM30 100h5v5h-5zM50 100h5v5h-5zM55 100h5v5h-5zM80 100h5v5h-5zM85 100h5v5h-5zM110 100h5v5h-5zM115 100h5v5h-5zM120 100h5v5h-5zM130 100h5v5h-5zM135 100h5v5h-5zM160 100h5v5h-5zM35 105h5v5h-5zM40 105h5v5h-5zM45 105h5v5h-5zM55 105h5v5h-5zM65 105h5v5h-5zM75 105h5v5h-5zM100 105h5v5h-5zM105 105h5v5h-5zM115 105h5v5h-5zM120 105h5v5h-5zM130 105h5v5h-5zM135 105h5v5h-5zM150 105h5v5h-5zM155 105h5v5h-5zM160 105h5v5h-5zM20 110h5v5h-5zM25 110h5v5h-5zM45 110h5v5h-5zM50 110h5v5h-5zM85 110h5v5h-5zM90 110h5v5h-5zM95 110h5v5h-5zM115 110h5v5h-5zM120 110h5v5h-5zM130 110h5v5h-5zM140 110h5v5h-5zM145 110h5v5h-5zM160 110h5v5h-5zM40 115h5v5h-5zM65 115h5v5h-5zM90 115h5v5h-5zM95 115h5v5h-5zM110 115h5v5h-5zM115 115h5v5h-5zM125 115h5v5h-5zM130 115h5v5h-5zM135 115h5v5h-5zM20 120h5v5h-5zM25 120h5v5h-5zM35 120h5v5h-5zM40 120h5v5h-5zM45 120h5v5h-5zM50 120h5v5h-5zM60 120h5v5h-5zM75 120h5v5h-5zM85 120h5v5h-5zM90 120h5v5h-5zM95 120h5v5h-5zM105 120h5v5h-5zM115 120h5v5h-5zM120 120h5v5h-5zM125 120h5v5h-5zM130 120h5v5h-5zM135 120h5v5h-5zM140 120h5v5h-5zM145 120h5v5h-5zM155 120h5v5h-5zM60 125h5v5h-5zM65 125h5v5h-5zM85 125h5v5h-5zM90 125h5v5h-5zM95 125h5v5h-5zM110 125h5v5h-5zM120 125h5v5h-5zM140 125h5v5h-5zM145 125h5v5h-5zM150 125h5v5h-5zM160 125h5v5h-5zM20 130h5v5h-5zM25 130h5v5h-5zM30 130h5v5h-5zM35 130h5v5h-5zM40 130h5v5h-5zM45 130h5v5h-5zM50 130h5v5h-5zM60 130h5v5h-5zM70 130h5v5h-5zM95 130h5v5h-5zM100 130h5v5h-5zM120 130h5v5h-5zM130 130h5v5h-5zM140 130h5v5h-5zM160 130h5v5h-5zM20 135h5v5h-5zM50 135h5v5h-5zM65 135h5v5h-5zM70 135h5v5h-5zM75 135h5v5h-5zM80 135h5v5h-5zM85 135h5v5h-5zM95 135h5v5h-5zM115 135h5v5h-5zM120 135h5v5h-5zM140 135h5v5h-5zM155 135h5v5h-5zM160 135h5v5h-5zM20 140h5v5h-5zM30 140h5v5h-5zM35 140h5v5h-5zM40 140h5v5h-5zM50 140h5v5h-5zM65 140h5v5h-5zM75 140h5v5h-5zM85 140h5v5h-5zM105 140h5v5h-5zM115 140h5v5h-5zM120 140h5v5h-5zM125 140h5v5h-5zM130 140h5v5h-5zM135 140h5v5h-5zM140 140h5v5h-5zM145 140h5v5h-5zM155 140h5v5h-5zM160 140h5v5h-5zM20 145h5v5h-5zM30 145h5v5h-5zM35 145h5v5h-5zM40 145h5v5h-5zM50 145h5v5h-5zM65 145h5v5h-5zM75 145h5v5h-5zM100 145h5v5h-5zM110 145h5v5h-5zM115 145h5v5h-5zM120 145h5v5h-5zM125 145h5v5h-5zM140 145h5v5h-5zM145 145h5v5h-5zM150 145h5v5h-5zM160 145h5v5h-5zM20 150h5v5h-5zM30 150h5v5h-5zM35 150h5v5h-5zM40 150h5v5h-5zM50 150h5v5h-5zM60 150h5v5h-5zM65 150h5v5h-5zM75 150h5v5h-5zM90 150h5v5h-5zM95 150h5v5h-5zM100 150h5v5h-5zM105 150h5v5h-5zM125 150h5v5h-5zM140 150h5v5h-5zM155 150h5v5h-5zM160 150h5v5h-5zM20 155h5v5h-5zM50 155h5v5h-5zM70 155h5v5h-5zM75 155h5v5h-5zM85 155h5v5h-5zM95 155h5v5h-5zM100 155h5v5h-5zM110 155h5v5h-5zM120 155h5v5h-5zM125 155h5v5h-5zM130 155h5v5h-5zM135 155h5v5h-5zM145 155h5v5h-5zM20 160h5v5h-5zM25 160h5v5h-5zM30 160h5v5h-5zM35 160h5v5h-5zM40 160h5v5h-5zM45 160h5v5h-5zM50 160h5v5h-5zM60 160h5v5h-5zM70 160h5v5h-5zM75 160h5v5h-5zM80 160h5v5h-5zM85 160h5v5h-5zM90 160h5v5h-5zM100 160h5v5h-5zM105 160h5v5h-5zM120 160h5v5h-5zM125 160h5v5h-5zM130 160h5v5h-5zM135 160h5v5h-5zM145 160h5v5h-5zM160 160h5v5h-5z" fill="#0E2A47"/></svg>';
  function demoMe() {
    var H = function (status, at, note) { return { status: status, at: at, note: note || null }; };
    var client = function (o) {
      return Object.assign({
        locations: null, employees: null, systems: null, yearsRecords: null,
        questionnaireAnswers: null, questionnaireSubmissionId: null,
        source: 'partner-entered', attributionStatus: 'credited',
        businessCity: '', businessState: '', licenseValue: null, ownerGross: null,
        feeAmount: null, feePaidAt: null, pipelineNote: null, pipelineUpdatedAt: null,
        history: [], deskStaffBand: '', amountApproved: false, approvedAmount: null, approvedAt: null
      }, o);
    };
    return {
      ok: true, demo: true,
      contractor: {
        id: 'demo-test-audit', email: 'test-audit-2026-11-21@example.com',
        name: 'TEST AUDIT 2026-11-21', company: 'TEST AUDIT 2026-11-21 LLC',
        status: 'active', ndaStatus: 'signed', agreementStatus: 'signed',
        agreementSignedAt: '2026-11-21T15:05:00Z', agreementAcceptedName: 'TEST AUDIT 2026-11-21',
        agreementAcceptedVersion: 'IEC-CRA-2026-11-12', agreementAcceptedVia: 'portal', phone: '(617) 555-0100',
        addressStreet: '100 Test Street', addressCity: 'Boston', addressState: 'MA', addressZip: '02136',
        website: '', source: 'public-signup', contractorType: 'Data network introductions',
        payoutMethod: 'wire', payoutLast4: '6789', w9OnFile: true, w9UploadedAt: '2026-11-21T15:20:00Z',
        createdAt: '2026-11-21T14:58:00Z', activatedAt: '2026-11-21T15:06:00Z'
      },
      frozen: false,
      clients: [
        client({ id: 'demo-c1', businessName: 'TEST AUDIT Client LLC', ownerName: 'Test Owner', ownerEmail: 'owner@test-audit-client.example', industry: 'general-business',
          status: 'registered', pipelineStatus: 'added', createdAt: '2026-11-21T15:31:00Z', locations: 2, employees: 34, deskStaffBand: '20-34',
          history: [H('added', '2026-11-21T15:31:00Z')] }),
        client({ id: 'demo-c2', businessName: 'Harbor Point Home Care LLC', ownerName: 'Dana Whitaker', ownerEmail: 'dana@harborpoint.example', industry: 'home-health',
          status: 'registered', pipelineStatus: 'questionnaire_answered', source: 'link', createdAt: '2026-11-19T10:12:00Z',
          locations: 3, employees: 58, yearsRecords: 9, questionnaireSubmissionId: 'demo-sub-2026-1102',
          history: [H('added', '2026-11-19T10:12:00Z'), H('questionnaire_answered', '2026-11-19T10:12:00Z')] }),
        client({ id: 'demo-c3', businessName: 'Northgate Retail Group Inc', ownerName: 'Marcus Bell', ownerEmail: 'mbell@northgate.example', industry: 'gas-convenience',
          status: 'registered', pipelineStatus: 'registered', createdAt: '2026-11-10T09:00:00Z', locations: 6, employees: 120, deskStaffBand: '76-200',
          history: [H('added', '2026-11-10T09:00:00Z'), H('questionnaire_sent', '2026-11-10T11:30:00Z'), H('questionnaire_answered', '2026-11-12T14:05:00Z'), H('assessment_done', '2026-11-14T10:00:00Z'), H('cnda_sent', '2026-11-15T09:15:00Z'), H('cnda_signed', '2026-11-17T16:40:00Z'), H('ready_to_register', '2026-11-18T10:20:00Z'), H('registered', '2026-11-18T10:21:00Z')] }),
        client({ id: 'demo-c4', businessName: 'Bay State Therapy Group LLC', ownerName: 'Priya Nair', ownerEmail: 'priya@baystatetherapy.example', industry: 'physical-therapy',
          status: 'registered', pipelineStatus: 'valuation_packaging', createdAt: '2026-11-05T13:00:00Z', locations: 5, employees: 86,
          amountApproved: true, approvedAmount: 216000, approvedAt: '2026-11-20T12:00:00Z',
          history: [H('added', '2026-11-05T13:00:00Z'), H('questionnaire_sent', '2026-11-05T15:00:00Z'), H('questionnaire_answered', '2026-11-07T09:30:00Z'), H('assessment_done', '2026-11-10T10:10:00Z'), H('cnda_sent', '2026-11-11T09:00:00Z'), H('cnda_signed', '2026-11-13T11:45:00Z'), H('ready_to_register', '2026-11-14T10:00:00Z'), H('registered', '2026-11-14T10:05:00Z'), H('intake_review', '2026-11-17T14:00:00Z'), H('valuation_packaging', '2026-11-20T12:30:00Z')] }),
        client({ id: 'demo-c5', businessName: 'Commonwealth Medical Practice PC', ownerName: 'Robert Chen', ownerEmail: 'rchen@commonwealthmed.example', industry: 'medical-practice',
          status: 'license_closed', pipelineStatus: 'deal_closed', createdAt: '2026-10-28T10:00:00Z', locations: 2, employees: 44,
          ownerGross: 500000, feeAmount: 10000, amountApproved: true, approvedAmount: 500000, approvedAt: '2026-11-15T10:00:00Z',
          history: [H('added', '2026-10-28T10:00:00Z'), H('questionnaire_answered', '2026-10-30T09:00:00Z'), H('registered', '2026-11-08T10:00:00Z'), H('intake_review', '2026-11-10T10:00:00Z'), H('valuation_packaging', '2026-11-13T10:00:00Z'), H('presented', '2026-11-16T10:00:00Z'), H('offer_received', '2026-11-18T10:00:00Z'), H('license_signed', '2026-11-20T10:00:00Z'), H('awaiting_payment', '2026-11-20T12:00:00Z'), H('deal_closed', '2026-11-21T09:00:00Z'), H('fee_earned', '2026-11-21T09:00:00Z')] }),
        client({ id: 'demo-c6', businessName: 'Old Colony Pharmacy Inc', ownerName: 'Grace Osei', ownerEmail: 'grace@oldcolony.example', industry: 'pharmacy',
          status: 'fee_paid', pipelineStatus: 'deal_closed', createdAt: '2026-10-12T10:00:00Z', locations: 4, employees: 63,
          ownerGross: 250000, feeAmount: 7500, feePaidAt: '2026-11-19T10:00:00Z', amountApproved: true, approvedAmount: 250000, approvedAt: '2026-10-30T10:00:00Z',
          history: [H('added', '2026-10-12T10:00:00Z'), H('registered', '2026-10-25T10:00:00Z'), H('deal_closed', '2026-11-04T10:00:00Z'), H('fee_earned', '2026-11-04T10:00:00Z'), H('fee_paid', '2026-11-19T10:00:00Z')] })
      ],
      feeTotals: { earned: 17500, paid: 7500, outstanding: 10000 },
      earnings: { projected: 6480, payable: 10000, paid: 7500, earned: 17500 },
      payout: { method: 'wire', last4: '6789', w9OnFile: true, w9UploadedAt: '2026-11-21T15:20:00Z', taxForm: { onFile: true, type: 'W-9', uploadedAt: '2026-11-21T15:20:00Z' }, set: true },
      agreementAccepted: { name: 'TEST AUDIT 2026-11-21', at: '2026-11-21T15:05:00Z', version: 'IEC-CRA-2026-11-12', via: 'portal' },
      iecEmail: 't.audit@iecincglobal.com',
      pipeline: ['added', 'questionnaire_sent', 'questionnaire_answered', 'assessment_done', 'cnda_sent', 'cnda_signed', 'ready_to_register', 'registered', 'intake_review', 'valuation_packaging', 'presented', 'buyer_diligence', 'offer_received', 'negotiating_terms', 'license_sent', 'license_signed', 'data_delivery', 'acceptance_review', 'awaiting_payment', 'deal_closed'],
      questionnaireSections: [],
      schedule: { status: 'ADOPTED', adoptedOn: '2026-11-19', examples: [
        { ownerGrossFrom: 100000, ownerGrossTo: 250000, feeFrom: 3000, feeTo: 7500, anchorGross: null, anchorFee: null },
        { ownerGrossFrom: 250000, ownerGrossTo: 500000, feeFrom: 7500, feeTo: 10000, anchorGross: null, anchorFee: null },
        { ownerGrossFrom: 500000, ownerGrossTo: 1000000, feeFrom: 10000, feeTo: 15000, anchorGross: null, anchorFee: null },
        { ownerGrossFrom: 1000000, ownerGrossTo: null, feeFrom: 15000, feeTo: null, anchorGross: 2000000, anchorFee: 25000 }
      ] },
      clientCode: 'VUNZ3YHP',
      clientLink: 'https://iecincglobal.com/r/VUNZ3YHP',
      clientLinkEmail: {
        subject: 'Your business data may be worth licensing \u2014 a short questionnaire from IEC, Inc.',
        body: ['Hello,', '', 'I am TEST AUDIT 2026-11-21, TEST AUDIT 2026-11-21 LLC. I work with IEC, Inc., and I am writing to introduce a program that may be worth your time.', '',
          'IEC helps business owners license their operational data. A license is not a sale: you keep full ownership of your data, the license covers defined uses for a defined term, and nothing moves without an agreement you sign.', '',
          'The first step is a short questionnaire \u2014 counts only. IEC reviews totals, years of history and the names of the systems you run. No individual records, no customer or patient information, ever.', '',
          'Approved licensing programs in this market range from $100,000 to $5,000,000 per term. The owner\u2019s share of any license IEC closes on your data is 80%, paid when the buyer pays.', '',
          'You can register your company and complete the questionnaire through my IEC client link:', 'https://iecincglobal.com/r/VUNZ3YHP', '',
          'The link is connected to my IEC partner record, so IEC can follow up with you directly and keep me posted on the process.', '',
          'Thank you for considering it.', '', 'TEST AUDIT 2026-11-21', 'TEST AUDIT 2026-11-21 LLC', 'IEC Partner'].join('\n'),
        link: 'https://iecincglobal.com/r/VUNZ3YHP'
      },
      inviteCode: 'AUDT2026',
      inviteLink: 'https://partners.iecincglobal.com/join/AUDT2026',
      inviteMessage: {
        subject: 'An invitation to the IEC Partner Program',
        body: ['Hello,', '', 'I am TEST AUDIT 2026-11-21, a partner with IEC, Inc. IEC works with business owners who license their operational data, and its partners are the people who make the introductions.', '',
          'I am inviting you to request your own IEC Partner Portal. Partners register the companies they introduce, follow each one through the process, and are paid a referral fee when a license closes \u2014 the terms are in the partner agreement you review and sign before anything opens.', '',
          'You can request access through my invitation link:', 'https://partners.iecincglobal.com/join/AUDT2026', '',
          'The link is connected to my IEC partner record, so IEC knows the invitation came from me.', '',
          'Thank you for considering it.', '', 'TEST AUDIT 2026-11-21', 'IEC Partner'].join('\n'),
        link: 'https://partners.iecincglobal.com/join/AUDT2026'
      },
      invitedPartners: [
        { name: 'Karim Haddad', company: 'Haddad Ventures LLC', status: 'active', createdAt: '2026-11-15T10:00:00Z' },
        { name: 'Lucia Mendes', company: 'Mendes Consulting LLC', status: 'invited', createdAt: '2026-11-20T10:00:00Z' }
      ],
      fastStart: { agreementAccepted: true, payoutsSet: true }
    };
  }

  /* ------------------------- core ------------------------- */
  var root = document.getElementById('pp-root');
  var params = new URLSearchParams(location.search);
  var DEMO = params.get('demo') === '1';
  /* The dedicated sign-in page (/signin, /es/signin) is for
     registered partners only: it renders the sign-in card alone —
     never the application form. The root door keeps both cards. */
  var SIGNIN_PAGE = window.PARTNER_PORTAL_PAGE === 'signin';
  /* The password-reset page (/reset-password, /es/reset-password):
     reached only from the emailed reset link; renders the reset
     form alone. */
  var RESET_PAGE = window.PARTNER_PORTAL_PAGE === 'reset';
  var state = { me: null, route: 'dashboard', clientId: null, qual: null };
  function demoSuffix() { return DEMO ? '?demo=1' : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtMoney(n) {
    if (n == null || n === '') return '—';
    return '$' + Number(n).toLocaleString('en-US');
  }
  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    return d.toLocaleDateString(LANG === 'es' ? 'es-US' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  function fmtDateTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 16).replace('T', ' ');
    return d.toLocaleString(LANG === 'es' ? 'es-US' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  /* Channel review state (Dec 8, 2026 — the review gate):
     '' = legacy record, never entered the gate; 'pending' = a
     newly registered record awaiting DrMorgan's review;
     'reviewed' = reviewed, ready to push; 'pushed' = the office
     recorded the manual push and the channel deal reference.
     "Channel" is the referral channel throughout this file —
     the file must never name it (partner-facing guard); the
     mapping lives in api/contractors.js. */
  function channelReviewLabel(p) {
    var r = p.channelReview || '';
    if (r === 'pending') return t('admin_review_pending');
    if (r === 'reviewed') return t('admin_reviewed');
    if (r === 'pushed') return t('admin_pushed');
    return t('admin_review_none');
  }
  /* The channel registration pack (Dec 8, 2026): the filled
     record copied out in the channel's own field labels, so the
     office pastes it into the channel portal after review —
     the manual push path, because the channel publishes no API.
     Lifecycle fields the channel fills later (Deal amount/stage,
     Rep, DCSA, Manifest) are shown too, so the office sees the
     whole record at a glance. IEC-only fields (sign-in, client
     link, invite link, agreement/NDA states, fees) stay out. */
  function channelPack(p) {
    function v(x) { return (x === null || x === undefined || x === '') ? '—' : String(x); }
    function contacts(list) {
      var arr = Array.isArray(list) ? list : [];
      if (!arr.length) return '—';
      return arr.map(function (c) { return [c.name, c.title, c.email, c.phone].filter(Boolean).join(' · '); }).join(' | ');
    }
    function activity(list) {
      var arr = Array.isArray(list) ? list : [];
      if (!arr.length) return '—';
      return arr.map(function (a) { return a.event + (a.at ? ' ' + fmtDate(a.at) : '') + (a.ref ? ' (' + a.ref + ')' : ''); }).join(' | ');
    }
    var dcsa = [v(p.dcsaStatus), p.dcsaDate ? fmtDate(p.dcsaDate) : '—', p.dcsaFee != null ? fmtMoney(p.dcsaFee) : '—', v(p.dcsaLegalNameStatus), p.dcsaNameMismatch ? 'Name mismatch' : ''].filter(Boolean).join(' · ');
    var manifest = [v(p.manifestStatus), v(p.manifestLink)].filter(Boolean).join(' · ');
    return [
      'Company: ' + v(p.company),
      'Website: ' + v(p.website),
      'Industry: ' + v(p.industry),
      'Location: ' + v(p.location),
      'Staff count: ' + v(p.staffCount),
      'Years in business: ' + v(p.yearsInBusiness),
      'Systems: ' + ((p.systems && p.systems.length) ? p.systems.join(', ') : '—'),
      'Lead source: ' + v(p.leadSource),
      'Lead source details: ' + v(p.leadSourceDetails),
      'Next steps: ' + v(p.nextSteps),
      'Main contact: ' + [p.name, p.signerTitle, p.email, p.phone].filter(Boolean).join(' · '),
      'Additional contacts: ' + contacts(p.sellerContacts),
      'Deal amount: ' + (p.dealAmount != null ? fmtMoney(p.dealAmount) : '—'),
      'Deal stage: ' + v(p.dealStage),
      'Channel Rep: ' + v(p.channelRep),
      'DCSA: ' + dcsa,
      'Manifest: ' + manifest,
      'Channel review: ' + channelReviewLabel(p),
      'Channel deal: ' + v(p.channelRef),
      'Activity: ' + activity(p.channelActivity)
    ].join('\n');
  }

  /* ---- External match (Dec 8, 2026): the IEC record shown
     beside its external equivalent. The stage map reads the
     external deal stages exactly as they appear on the live
     external referral list (Dec 8: "Discovery Booked",
     "Manifest Prep", "Manifest Review", "DCSA + Manifest Sent",
     "Offer Accepted"). A null entry means no equivalent was
     observed for that IEC stage — shown as "—", never guessed.
     "DCSA + Manifest Sent" has no IEC equivalent at all, so it
     can only appear as a stage recorded from the external system
     itself. The fee pipeline (registered → agreement_signed →
     license_closed → fee_paid) has NO external equivalent:
     the external payout is a separate schedule and is never
     synced (mirror design §5). Boston Pain Center never
     mirrors. ---- */
  var DS_STAGE_MAP = {
    added: null, questionnaire_sent: null,
    questionnaire_answered: 'Discovery Booked', assessment_done: 'Discovery Booked',
    cnda_sent: 'Manifest Prep', cnda_signed: 'Manifest Prep', ready_to_register: 'Manifest Prep',
    registered: 'Manifest Prep', intake_review: 'Manifest Prep',
    valuation_packaging: 'Manifest Review', presented: 'Manifest Review',
    buyer_diligence: 'Manifest Review', offer_received: 'Offer Accepted', negotiating_terms: 'Offer Accepted',
    license_sent: 'Offer Accepted', license_signed: 'Offer Accepted', data_delivery: 'Offer Accepted',
    acceptance_review: 'Offer Accepted', awaiting_payment: 'Offer Accepted', deal_closed: 'Offer Accepted'
  };
  var DS_MIRROR_LABELS = { awaiting_review: 'ds_state_awaiting', reviewed: 'ds_state_reviewed', pushed: 'ds_state_pushed', failed: 'ds_state_failed' };
  function dsMirrorOf(r) {
    var m = (r && r.externalMirror) || {};
    return { state: m.state || 'awaiting_review', reviewedAt: m.reviewedAt || null, pushedAt: m.pushedAt || null,
      externalRef: m.externalRef || '', externalRep: m.externalRep || '', externalStage: m.externalStage || '',
      dcsaStatus: m.dcsaStatus || '', manifestStatus: m.manifestStatus || '', lastError: m.lastError || '',
      changeRequests: Array.isArray(m.changeRequests) ? m.changeRequests : [] };
  }
  function isBpcReferral(r) { return /boston pain/i.test(String((r && r.businessName) || '')); }
  /* Forecast math, client side (Dec 8, 2026 Overview redesign):
     mirrors the server's overviewForecast — the server payload
     carries the computed forecast and wins when present; this
     fallback keeps the Overview rendering from an older cached
     payload. Same adopted schedule as api/_contractors-fees.js
     (3% of the first $250,000 + 1% above, no cap). A blank
     expected gross contributes nothing, never invented. */
  function fcFee(gross) {
    var v = Number(gross);
    if (!Number.isFinite(v) || v <= 0) return 0;
    var first = Math.min(v, 250000);
    return Math.floor(first * 0.03) + Math.floor((v - first) * 0.01);
  }
  function fcGross(r) {
    var v = Number(r && r.expectedGross);
    return Number.isFinite(v) && v > 0 ? v : null;
  }
  function forecastOf(partners, referrals) {
    var revoked = {};
    (partners || []).forEach(function (p) { if (p.status === 'revoked') revoked[p.id] = true; });
    var live = (referrals || []).filter(function (r) { return !revoked[r.contractorId] && !isBpcReferral(r); });
    var out = { pipelineValue: 0, projectedFees: 0, referralCount: live.length, withValue: 0, byPartner: [], byStage: [] };
    var bpMap = {};
    (partners || []).forEach(function (p) {
      if (p.status === 'revoked') return;
      bpMap[p.id] = { contractorId: p.id, name: p.name || '', company: p.company || '', referralCount: 0, withValue: 0, pipelineValue: 0, projectedFees: 0 };
    });
    var bsMap = {};
    live.forEach(function (r) {
      var g = fcGross(r); var fee = g === null ? 0 : fcFee(g);
      if (g !== null) { out.pipelineValue += g; out.projectedFees += fee; out.withValue++; }
      var bp = bpMap[r.contractorId];
      if (bp) { bp.referralCount++; if (g !== null) { bp.withValue++; bp.pipelineValue += g; bp.projectedFees += fee; } }
      var st = r.pipelineStatus || 'added';
      var bs = bsMap[st] || (bsMap[st] = { stage: st, referralCount: 0, withValue: 0, pipelineValue: 0, projectedFees: 0 });
      bs.referralCount++;
      if (g !== null) { bs.withValue++; bs.pipelineValue += g; bs.projectedFees += fee; }
    });
    out.byPartner = Object.values(bpMap);
    out.byStage = Object.values(bsMap);
    return out;
  }
  function dsStageFor(r) {
    /* A stage recorded from the external system itself wins;
       otherwise the IEC pipeline stage is shown beside its
       external equivalent — the IEC stage itself is never
       overwritten. */
    var m = dsMirrorOf(r);
    if (m.externalStage) return { label: m.externalStage, recorded: true };
    var mapped = DS_STAGE_MAP[r.pipelineStatus || 'added'];
    return { label: mapped || null, recorded: false };
  }
  function dsVal(v) { return (v === null || v === undefined || v === '') ? '—' : String(v); }
  function dsRow(label, value) { return '<tr><td>' + esc(label) + '</td><td>' + value + '</td></tr>'; }
  /* The agreement line the portal shows back to the partner —
     the acceptance of record (version + exact time) when he
     accepted in-portal; the office-recorded line when the
     agreement was signed on paper; empty while pending. */
  function agreementLine(me) {
    var a = me.agreementAccepted;
    if (a && a.version) return tf('agr_accepted_line', { version: a.version, when: fmtDateTime(a.at) });
    var c = me.contractor || {};
    if ((c.agreementStatus || 'pending') === 'signed') return tf('agr_status_office', { when: fmtDate(c.agreementSignedAt) });
    return '';
  }
  function ndaLine(me) {
    var a = me.ndaAccepted;
    if (a && a.version) return tf('nda_accepted_line', { when: fmtDateTime(a.at) });
    var c = me.contractor || {};
    if (c.ndaStatus === 'signed') return t('doc_ndaline');
    return '';
  }
  /* The signed-instruments row shown wherever an acceptance is
     displayed: read the full document inside the portal, or
     download the signed-copy PDF — for the agreement and for
     the CNDA alike. Each pair appears only while that signature
     stands. In the demo the buttons render (the layout is the
     point of the preview) and answer with the demo notice, the
     same pattern as the tax-form upload. */
  function docButtons(me) {
    var c = me.contractor || {};
    var out = '';
    if ((c.agreementStatus || 'pending') === 'signed') {
      out += DEMO
        ? '<button class="pp-btn" data-doc-demo>' + esc(t('doc_view_agreement')) + '</button> '
        : '<a class="pp-btn" href="#/agreement">' + esc(t('doc_view_agreement')) + '</a> ';
      out += DEMO
        ? '<button class="pp-btn pp-btn-ghost" data-doc-demo>' + esc(t('doc_download_pdf')) + '</button> '
        : '<a class="pp-btn pp-btn-ghost" href="' + downloadHref('my-agreement-pdf') + '">' + esc(t('doc_download_pdf')) + '</a> ';
    }
    if (c.ndaStatus === 'signed') {
      out += DEMO
        ? '<button class="pp-btn" data-doc-demo>' + esc(t('doc_view_cnda')) + '</button> '
        : '<a class="pp-btn" href="#/cnda">' + esc(t('doc_view_cnda')) + '</a> ';
      out += DEMO
        ? '<button class="pp-btn pp-btn-ghost" data-doc-demo>' + esc(t('doc_download_pdf')) + '</button>'
        : '<a class="pp-btn pp-btn-ghost" href="' + downloadHref('my-cnda-pdf') + '">' + esc(t('doc_download_pdf')) + '</a>';
    }
    return out ? '<p class="pp-p pp-doc-actions">' + out + '</p>' : '';
  }
  /* The in-portal document reader: the full signed instrument,
     fetched from the partner's own session (the API builds it
     from his record — there is nothing to name but his own). */
  function viewDocument(me, kind) {
    var isAgr = kind === 'agreement';
    setTimeout(function () { loadDocument(kind); }, 0);
    return '<p class="pp-p"><a class="pp-btn pp-btn-ghost" href="#/dashboard">' + esc(t('doc_back')) + '</a></p>' +
      '<h1 class="pp-h1">' + esc(isAgr ? t('doc_agr_heading') : t('doc_cnda_heading')) + '</h1>' +
      '<p class="pp-sub">' + esc(t('doc_your_copy')) + ' · ' + esc(isAgr ? (agreementLine(me) || t('pending')) : (ndaLine(me) || t('pending'))) + '</p>' +
      '<p class="pp-p">' + (DEMO
        ? '<button class="pp-btn" data-doc-demo>' + esc(t('doc_download_pdf')) + '</button>'
        : '<a class="pp-btn" href="' + downloadHref(isAgr ? 'my-agreement-pdf' : 'my-cnda-pdf') + '">' + esc(t('doc_download_pdf')) + '</a>') + '</p>' +
      '<div class="pp-card"><div class="pp-agreement pp-doc-full" id="pp-doc-body"><p class="pp-p pp-muted">' + esc(t('loading')) + '</p></div></div>';
  }
  function loadDocument(kind) {
    if (!document.getElementById('pp-doc-body')) return;
    api({ action: kind === 'agreement' ? 'my-agreement' : 'my-cnda' }, 'GET').then(function (res) {
      var box = document.getElementById('pp-doc-body');
      if (!box) return;
      if (res.status === 200 && res.body && res.body.ok && res.body.html) box.innerHTML = res.body.html;
      else box.innerHTML = '<p class="pp-error">' + esc(t('doc_load_fail')) + '</p>';
    }).catch(function () {
      var box = document.getElementById('pp-doc-body');
      if (box) box.innerHTML = '<p class="pp-error">' + esc(t('doc_load_fail')) + '</p>';
    });
  }
  function toast(msg) {
    var el = document.getElementById('pp-toast');
    if (!el) { el = document.createElement('div'); el.id = 'pp-toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    setTimeout(function () { el.classList.remove('show'); }, 2600);
  }
  function api(body, method) {
    if (DEMO) return Promise.reject(new Error('demo'));
    /* The API takes the action from the QUERY STRING (the same
       contract the Desk and the legacy pages use); the rest of
       the payload travels in the POST body. */
    var action = body && body.action ? String(body.action) : '';
    var rest = {};
    if (body) for (var k in body) if (k !== 'action') rest[k] = body[k];
    var url = '/api/contractors?action=' + encodeURIComponent(action);
    if (method === 'GET') {
      /* GET actions (me, agreement) take their parameters in the
         query string — there is no body. */
      for (var q in rest) url += '&' + encodeURIComponent(q) + '=' + encodeURIComponent(rest[q]);
      return fetch(url, { credentials: 'same-origin' })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); });
    }
    return fetch(url, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rest)
    }).then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); });
  }
  function apiGet(action) {
    if (DEMO) return Promise.reject(new Error('demo'));
    return fetch('/api/contractors?action=' + encodeURIComponent(action), { credentials: 'same-origin' })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); });
  }
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast(t('copy_hint')); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else fallback();
  }
  function downloadHref(action) { return '/api/contractors?action=' + action; }

  /* ------------------------- routing ------------------------- */
  function currentHash() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/');
    if (parts[0] === 'referrals' && parts[1]) return { route: 'client', id: parts[1] };
    if (['dashboard', 'referrals', 'earnings', 'partners', 'resources', 'settings', 'agreement', 'cnda'].indexOf(parts[0]) >= 0) return { route: parts[0] };
    return { route: 'dashboard' };
  }
  window.addEventListener('hashchange', function () { render(); });
  function go(route, id) {
    location.hash = '#/' + route + (id ? '/' + id : '');
  }

  /* ------------------------- boot ------------------------- */
  function boot() {
    if (RESET_PAGE) { renderResetPassword(); return; }
    if (location.pathname.indexOf('/join/') >= 0) { renderJoin(); return; }
    var token = params.get('t');
    if (token) { renderOnboarding(token); return; }
    if (DEMO) { state.me = demoMe(); render(); return; }
    api({ action: 'me' }, 'GET').then(function (res) {
      if (res.status === 200 && res.body && res.body.ok) { state.me = res.body; render(); }
      else renderDoor();
    }).catch(function () { renderDoor(); });
  }

  /* The client link THIS portal presents: the standalone
     portal's own landing, re-based onto the current origin — on
     the portal host it is /r/<code>; in the site preview it is
     /partners/r/<code>, so a preview click follows the real
     route. The ready email template is re-based the same way
     (its link line swapped for the presented link). */
  function standaloneLink(me) {
    var code = me.clientCode || '';
    if (!code) return me.portalClientLink || me.clientLink || '';
    var onPartnersHost = /^partners\./.test(location.hostname);
    return location.origin + (onPartnersHost ? '/r/' : '/partners/r/') + code;
  }
  function displayEmail(me, link) {
    var src = me.portalClientLinkEmail || me.clientLinkEmail;
    if (!src) return null;
    var from = me.portalClientLinkEmail ? me.portalClientLink : me.clientLink;
    if (!from || from === link) return src;
    return {
      subject: src.subject,
      body: String(src.body || '').split(from).join(link),
      link: link
    };
  }

  /* ------------------------- shell ------------------------- */
  function render() {
    var me = state.me;
    if (!me) return;
    /* Admin account (Nov 23, 2026): IEC's own office account
       signs in through the same door but lands on the office
       view — partners, their states and their referrals —
       never on a partner dashboard (it has no book of its own). */
    if (!DEMO && me.contractor && me.contractor.role === 'admin') { renderAdmin(); return; }
    /* Credentials gate (Nov 23, 2026 — the migration route): an
       active or paused partner holding a session but NO
       credentials yet is routed through the set-credentials step
       before the Dashboard, until credentials exist. His data,
       referrals and client link are untouched — this is the one
       screen between his link sign-in and his portal. */
    if (!DEMO && me.contractor && me.contractor.credentialsSet === false
      && (me.contractor.status === 'active' || me.contractor.status === 'paused')) {
      renderSetCredentialsGate();
      return;
    }
    state.displayLink = standaloneLink(me);
    state.displayEmail = displayEmail(me, state.displayLink);
    var r = currentHash();
    state.route = r.route; state.clientId = r.id || null;
    var c = me.contractor;
    var navItems = [
      ['dashboard', t('nav_dashboard')], ['referrals', t('nav_referrals')], ['earnings', t('nav_earnings')],
      ['partners', t('nav_partners')], ['resources', t('nav_resources')], ['settings', t('nav_settings')]
    ];
    var nav = navItems.map(function (n) {
      return '<a href="#/' + n[0] + '" class="' + (r.route === n[0] || (r.route === 'client' && n[0] === 'referrals') ? 'active' : '') + '">' + esc(n[1]) + '</a>';
    }).join('');
    var frozenBanner = '';
    if (c.status === 'paused') frozenBanner = '<div class="pp-banner pp-banner-warn">' + esc(t('frozen_paused')) + '</div>';
    if (c.status === 'revoked') frozenBanner = '<div class="pp-banner pp-banner-danger">' + esc(t('frozen_revoked')) + '</div>';
    var body = '';
    if (r.route === 'dashboard') body = viewDashboard(me);
    else if (r.route === 'referrals') body = viewReferrals(me);
    else if (r.route === 'client') body = viewClient(me, r.id);
    else if (r.route === 'earnings') body = viewEarnings(me);
    else if (r.route === 'partners') body = viewPartners(me);
    else if (r.route === 'resources') body = viewResources(me);
    else if (r.route === 'settings') body = viewSettings(me);
    else if (r.route === 'agreement') body = viewDocument(me, 'agreement');
    else if (r.route === 'cnda') body = viewDocument(me, 'cnda');
    root.innerHTML =
      (DEMO ? '<div class="pp-demo-ribbon">' + esc(t('demo_ribbon')) + '</div>' : '') +
      '<div class="pp-app"><aside class="pp-side">' +
      '<div class="pp-brand"><img class="pp-brand-logo" src="/assets/iec-logo-light.png" alt="IEC, Inc."><div><div class="pp-brand-name">IEC, Inc.</div><div class="pp-brand-sub">' + esc(t('product')) + '</div></div></div>' +
      '<nav class="pp-nav">' + nav + '</nav>' +
      '<div class="pp-side-foot">' + esc(t('questions')) + ' <a href="mailto:info@iecincglobal.com">info@iecincglobal.com</a>' +
      (DEMO ? '' : '<br><button class="pp-linklike" id="pp-signout">' + esc(t('sign_out')) + '</button>') + '</div>' +
      '</aside><main class="pp-main">' +
      '<div class="pp-topbar"><div class="pp-topbar-id"><span class="pp-topbar-name">' + esc(c.name) + '</span>' +
      (c.company ? '<span class="pp-topbar-co">' + esc(c.company) + '</span>' : '') + '</div>' +
      (c.status === 'active' ? '<a class="pp-btn pp-btn-small" href="#/referrals">' + esc(t('add_client')) + '</a>' : '') + '</div>' +
      frozenBanner + body +
      '<footer class="pp-footer"><strong>IEC, Inc.</strong><span>· ' + esc(t('product')) + '</span><span>·</span><a href="https://iecincglobal.com">iecincglobal.com</a></footer>' +
      '</main></div>';
    bindShell();
  }
  function bindShell() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-doc-demo]'), function (b) {
      b.addEventListener('click', function () { toast(t('demo_blocked')); });
    });
    var so = document.getElementById('pp-signout');
    if (so) so.addEventListener('click', function () {
      api({ action: 'logout' }).then(function () { location.hash = ''; location.reload(); });
    });
    var b = document.getElementById('pp-copy-link');
    if (b) b.addEventListener('click', function () { copyText(state.displayLink, t('link_copied')); });
    var ce = document.getElementById('pp-copy-email');
    if (ce) ce.addEventListener('click', function () {
      copyText('Subject: ' + state.displayEmail.subject + '\n\n' + state.displayEmail.body, t('email_copied'));
    });
    var cm = document.getElementById('pp-copy-message');
    if (cm) cm.addEventListener('click', function () {
      copyText('Subject: ' + state.me.inviteMessage.subject + '\n\n' + state.me.inviteMessage.body, t('message_copied'));
    });
    var ci = document.getElementById('pp-copy-invite');
    if (ci) ci.addEventListener('click', function () { copyText(state.me.inviteLink, t('link_copied')); });
    var sent = document.getElementById('pp-i-sent');
    if (sent) sent.addEventListener('click', function () {
      if (DEMO) { toast(t('demo_blocked')); return; }
      api({ action: 'send-questionnaire', clientId: sent.getAttribute('data-id') }).then(function (res) {
        if (res.status === 200) { refresh(); } else toast(t('step_record_fail'));
      });
    });
    bindQualification(); bindAddClient(); bindSettingsForms(); bindTaxForm();
  }
  function refresh() {
    api({ action: 'me' }, 'GET').then(function (res) {
      if (res.status === 200 && res.body.ok) { state.me = res.body; render(); }
    });
  }

  /* ------------------- admin (office) view -------------------
     IEC's own admin account only: the partners, their states
     and their referrals, read from admin-overview (the same
     payload the Desk's admin-list builds). Read-only by design —
     no office action is offered here; invitations, signatures
     and pipeline steps stay in the Desk Partners admin. */
  function renderAdmin() {
    root.innerHTML = '<div class="pp-app"><main class="pp-main"><p class="pp-sub">' + esc(t('admin_loading')) + '</p></main></div>';
    api({ action: 'admin-overview' }, 'GET').then(function (res) {
      if (res.status !== 200 || !res.body || !res.body.ok) { renderDoor(); return; }
      state.admin = res.body;
      renderAdminView();
    }).catch(function () { renderDoor(); });
  }
  function renderAdminView() {
    var me = state.me;
    var data = state.admin || {};
    var c = me.contractor || {};
    var partners = data.contractors || [];
    var referrals = data.referrals || [];
    var holds = data.linkHolds || [];
    var pipeline = data.pipeline || [];
    var tab = state.adminTab || 'overview';
    var byPartner = {};
    partners.forEach(function (p) { byPartner[p.id] = p; });
    var clientCount = {};
    referrals.forEach(function (r) { clientCount[r.contractorId] = (clientCount[r.contractorId] || 0) + 1; });
    var activeCount = partners.filter(function (p) { return p.status === 'active'; }).length;
    var feesEarned = 0, feesPaid = 0;
    partners.forEach(function (p) { var ft = p.feeTotals || {}; feesEarned += Number(ft.earned) || 0; feesPaid += Number(ft.paid) || 0; });
    /* Mirror coverage, same rule as the referral count: revoked
       partners' referrals are not in-program, so they count
       nowhere — not in Referrals, not here either. */
    var revokedIds = {};
    partners.forEach(function (p) { if (p.status === 'revoked') revokedIds[p.id] = true; });
    var mirrorLive = referrals.filter(function (r) { return !revokedIds[r.contractorId]; });
    var inDsCount = mirrorLive.filter(function (r) { return dsMirrorOf(r).state === 'pushed'; }).length;
    var awaitingCount = mirrorLive.filter(function (r) { return dsMirrorOf(r).state === 'awaiting_review'; }).length;

    function abtn(act, id, label, cls, extra) {
      return '<button class="pp-btn pp-btn-small ' + (cls || '') + '" data-act="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + (extra ? ' ' + extra : '') + '>' + esc(label) + '</button>';
    }
    function signinState(p) {
      return p.username
        ? esc(t('admin_username')) + ': ' + esc(p.username) + ' · ' + esc(p.credentialsSet ? t('admin_pw_set') : t('admin_pw_unset'))
        : '—';
    }
    function dsAdminCard(r) {
      var m = dsMirrorOf(r);
      var bpc = isBpcReferral(r);
      var st = dsStageFor(r);
      var stageCell = esc(st.label || '—') + ' <span class="pp-sub">(' + esc(st.recorded ? t('ds_stage_recorded') : t('ds_stage_reading')) + ')</span>';
      if (m.dcsaStatus === 'Signed') stageCell += ' · ' + esc(t('ds_lock_note'));
      var stateCell = esc(t(DS_MIRROR_LABELS[m.state] || 'ds_state_awaiting'));
      if (m.reviewedAt) stateCell += ' · ' + esc(fmtDate(m.reviewedAt));
      if (m.pushedAt) stateCell += ' · ' + esc(fmtDate(m.pushedAt));
      if (m.state === 'failed' && m.lastError) stateCell += ' · ' + esc(m.lastError);
      var contacts = esc(r.ownerName || '—') + (r.ownerEmail ? ' · ' + esc(r.ownerEmail) : '') + ' · ' + esc(t('ds_main'));
      var activity = (r.pipelineHistory || []).map(function (h) {
        return '<div>' + esc(fmtDate(h.at)) + ' — ' + esc(stageLabel(h.status)) + (h.note ? ' · ' + esc(h.note) : '') + '</div>';
      }).join('') || '—';
      var rows = '';
      rows += dsRow(t('ds_mirror_state'), stateCell);
      rows += dsRow(t('ds_deal_amount'), '—');
      rows += dsRow(t('ds_stage'), stageCell);
      rows += dsRow(t('ds_rep'), esc(dsVal(m.externalRep)));
      rows += dsRow(t('ds_lead_source'), '—');
      rows += dsRow(t('ds_lead_details'), 'Mohammed Morgan');
      rows += dsRow(t('ds_seller_contacts'), contacts);
      rows += dsRow(t('ds_website'), r.website ? '<a href="' + esc(r.website) + '">' + esc(r.website) + '</a>' : '—');
      rows += dsRow(t('ds_next_steps'), esc(dsVal(r.pipelineNote)));
      rows += dsRow(t('ds_industry'), esc(dsVal(r.industry ? indLabel(r.industry) : '')));
      rows += dsRow(t('ds_location'), esc(dsVal([r.businessCity, r.businessState].filter(Boolean).join(', '))));
      rows += dsRow(t('ds_staff'), esc(dsVal(r.employees)));
      rows += dsRow(t('ds_years'), esc(dsVal(r.yearsRecords)));
      rows += dsRow(t('ds_systems'), esc(dsVal(r.systems)));
      rows += dsRow(t('ds_dcsa_status'), esc(dsVal(m.dcsaStatus)));
      rows += dsRow(t('ds_manifest_status'), esc(dsVal(m.manifestStatus)));
      rows += dsRow(t('ds_recordings'), '—');
      rows += dsRow(t('ds_activity'), activity);
      var acts = '';
      if (!bpc) {
        if (m.state === 'awaiting_review' || m.state === 'failed') acts += abtn('ds-review', r.id, t('ds_review')) + ' ';
        if (m.state === 'reviewed') {
          acts += '<input class="pp-input" id="pp-ds-ref" placeholder="' + esc(t('ds_push_ref')) + '"> ' + abtn('ds-push', r.id, t('ds_push'), '', 'data-ref-input="pp-ds-ref" data-fail-input="pp-ds-fail-reason"') + ' ';
          acts += '<input class="pp-input" id="pp-ds-fail-reason" placeholder="' + esc(t('ds_fail_reason')) + '"> ' + abtn('ds-fail', r.id, t('ds_fail'), 'pp-btn-ghost', 'data-ref-input="pp-ds-ref" data-fail-input="pp-ds-fail-reason"');
        }
      }
      var reqHtml = '<h3 class="pp-h3">' + esc(t('ds_change_title')) + '</h3>';
      var reqs = m.changeRequests || [];
      if (!reqs.length) reqHtml += '<p class="pp-sub">' + esc(t('ds_change_none')) + '</p>';
      else reqHtml += reqs.map(function (q) {
        var line = '<div>' + esc(t('ds_change_field')) + ': ' + esc(t('ds_field_' + q.field) || q.field) + ' → ' + esc(String(q.value)) + ' · ' + esc(t('ds_change_requested')) + ' ' + esc(fmtDate(q.requestedAt)) + (q.requestedBy ? ' · ' + esc(q.requestedBy) : '');
        if (q.state === 'requested') line += ' ' + abtn('ds-change-apply', q.id, t('ds_change_apply')) + ' ' + abtn('ds-change-reject', q.id, t('ds_change_reject'), 'pp-btn-ghost');
        else line += ' · ' + esc(q.state);
        return line + '</div>';
      }).join('');
      return '<div class="pp-card"><h2 class="pp-h2">' + esc(t('ds_title')) + '</h2>' +
        '<p class="pp-sub">' + esc(t('ds_push_note')) + '</p>' +
        (bpc ? '<p class="pp-sub">' + esc(t('ds_bpc_note')) + '</p>' : '') +
        '<table class="pp-table"><tbody>' + rows + '</tbody></table>' +
        (acts ? '<div class="pp-actions">' + acts + '</div>' : '') + reqHtml + '</div>';
    }

    var body = '';
    if (tab === 'overview') {
      /* Forecast first (Dec 8, 2026 Overview redesign): the
         primary view is the projection — whole program and per
         partner — computed server-side (data.overviewForecast)
         with the client fallback above. The counts strip below
         stays as the real-numbers view; every card is clickable
         and navigates to its matching filtered list. */
      var fc = data.overviewForecast || forecastOf(partners, referrals);
      var fcPartnerRows = (fc.byPartner || []).map(function (bp) {
        return '<tr><td data-label="' + esc(t('admin_col_partner')) + '">' + esc(bp.name) + (bp.company ? '<br><span class="pp-muted">' + esc(bp.company) + '</span>' : '') + '</td>' +
          '<td data-label="' + esc(t('fc_referrals')) + '">' + String(bp.referralCount) + '</td><td data-label="' + esc(t('fc_pipeline')) + '">' + fmtMoney(bp.pipelineValue) + '</td><td data-label="' + esc(t('fc_fees')) + '">' + fmtMoney(bp.projectedFees) + '</td>' +
          '<td>' + abtn('p-view', bp.contractorId, t('admin_view')) + '</td></tr>';
      }).join('');
      var fcStageRows = (fc.byStage || []).map(function (bs) {
        return '<tr><td data-label="' + esc(t('admin_col_stage')) + '">' + esc(bs.stage) + '</td><td data-label="' + esc(t('fc_referrals')) + '">' + String(bs.referralCount) + '</td><td data-label="' + esc(t('fc_pipeline')) + '">' + fmtMoney(bs.pipelineValue) + '</td><td data-label="' + esc(t('fc_fees')) + '">' + fmtMoney(bs.projectedFees) + '</td></tr>';
      }).join('');
      body = '<div class="pp-card"><h2 class="pp-h2">' + esc(t('fc_title')) + '</h2>' +
        '<p class="pp-sub">' + esc(t('fc_note')) + '</p>' +
        '<div class="pp-stats">' +
        statCard(t('fc_pipeline'), fmtMoney(fc.pipelineValue)) +
        statCard(t('fc_fees'), fmtMoney(fc.projectedFees)) +
        statCard(t('fc_referrals'), String(fc.referralCount), String(fc.withValue) + ' ' + t('fc_with_value')) +
        '</div>' +
        '<h3 class="pp-h3">' + esc(t('fc_by_partner')) + '</h3>' +
        (fcPartnerRows ? '<table class="pp-table pp-table-stack"><thead><tr><th>' + esc(t('admin_col_partner')) + '</th><th>' + esc(t('fc_referrals')) + '</th><th>' + esc(t('fc_pipeline')) + '</th><th>' + esc(t('fc_fees')) + '</th><th></th></tr></thead><tbody>' + fcPartnerRows + '</tbody></table>' : '<p class="pp-sub">' + esc(t('admin_no_partners')) + '</p>') +
        '<h3 class="pp-h3">' + esc(t('fc_by_stage')) + '</h3>' +
        (fcStageRows ? '<table class="pp-table pp-table-stack"><thead><tr><th>' + esc(t('admin_col_stage')) + '</th><th>' + esc(t('fc_referrals')) + '</th><th>' + esc(t('fc_pipeline')) + '</th><th>' + esc(t('fc_fees')) + '</th></tr></thead><tbody>' + fcStageRows + '</tbody></table>' : '<p class="pp-sub">' + esc(t('admin_no_referrals')) + '</p>') +
        '</div>' +
        '<div class="pp-stats">' +
        statCard(t('admin_partners'), String(partners.length), null, 'stat', 'partners') +
        statCard(t('admin_active'), String(activeCount), null, 'stat', 'partners-active') +
        statCard(t('admin_referrals'), String(typeof data.overviewReferralCount === 'number' ? data.overviewReferralCount : referrals.length), null, 'stat', 'referrals') +
        statCard(t('admin_fees_earned'), fmtMoney(feesEarned), null, 'stat', 'fees') +
        statCard(t('admin_fees_paid'), fmtMoney(feesPaid), null, 'stat', 'fees') +
        statCard(t('admin_pending_review'), String(partners.filter(function (pp) { return pp.channelReview === 'pending'; }).length), null, 'stat', 'partners-pending') +
        statCard(t('ds_in_external'), String(inDsCount), null, 'stat', 'referrals-pushed') +
        statCard(t('ds_awaiting_review'), String(awaitingCount), null, 'stat', 'referrals-awaiting') + '</div>' +
        '<div class="pp-card"><h2 class="pp-h2">' + esc(t('admin_recent')) + '</h2>' +
        (referrals.length ? '<table class="pp-table pp-table-stack"><tbody>' + referrals.slice(0, 8).map(function (r) {
          var p = byPartner[r.contractorId] || {};
          return '<tr><td data-label="' + esc(t('admin_col_business')) + '">' + esc(r.businessName) + '</td><td data-label="' + esc(t('admin_col_partner')) + '">' + esc(p.name || '') + '</td><td data-label="' + esc(t('admin_col_stage')) + '">' + esc(r.pipelineStatus || 'added') + '</td><td data-label="' + esc(t('col_date')) + '">' + fmtDate(r.createdAt) + '</td><td>' + abtn('r-view', r.id, t('admin_view')) + '</td></tr>';
        }).join('') + '</tbody></table>' : '<p class="pp-sub">' + esc(t('admin_no_referrals')) + '</p>') + '</div>';
    }

    if (tab === 'partners') {
      var detail = state.adminPartnerId ? byPartner[state.adminPartnerId] : null;
      if (detail) {
        var p = detail;
        var ft = p.feeTotals || {};
        var acts = '';
        acts += abtn('p-send-invite', p.id, t('admin_send_invite'));
        acts += ' ' + abtn('p-mint-link', p.id, t('admin_mint_link'), 'pp-btn-ghost');
        if ((p.agreementStatus || 'pending') !== 'signed') acts += ' ' + abtn('p-set-agreement', p.id, t('admin_mark_agreement'));
        if (p.ndaStatus !== 'signed') acts += ' ' + abtn('p-set-nda', p.id, t('admin_mark_nda'));
        if (p.credentialsSet) acts += ' ' + abtn('p-reset-pw', p.id, t('admin_reset_pw'), 'pp-btn-ghost');
        if (p.status === 'active') acts += ' ' + abtn('p-pause', p.id, t('admin_pause'), 'pp-btn-ghost') + ' ' + abtn('p-revoke', p.id, t('admin_revoke'), 'pp-btn-ghost');
        if (p.status === 'paused') acts += ' ' + abtn('p-resume', p.id, t('admin_resume')) + ' ' + abtn('p-revoke', p.id, t('admin_revoke'), 'pp-btn-ghost');
        if (p.status === 'revoked') acts += ' ' + abtn('p-reactivate', p.id, t('admin_reactivate'));
        /* Dec 8, 2026 — all-test cleanup: Delete also shows on a
           REVOKED record when it is test-marked (the word "test"
           in the name or company — the same rule as the
           endpoint; the email is not part of the marker, since
           every .test address would match). A revoked real
           partner, an active partner and the IEC admin account
           never get the button; the endpoint refuses them too. */
        var isTestRec = /\btest\b/i.test([p.name || '', p.company || ''].join(' '));
        if ((p.status === 'invited' && !p.activatedAt) || (p.status === 'revoked' && isTestRec)) acts += ' ' + abtn('p-delete', p.id, t('admin_delete'), 'pp-btn-ghost');
        if (p.clientLink) acts += ' ' + abtn('p-copy-client', p.id, t('admin_copy_client'), 'pp-btn-ghost');
        if (p.inviteLink) acts += ' ' + abtn('p-copy-invite', p.id, t('admin_copy_invite'), 'pp-btn-ghost');
        /* Channel card (Dec 8, 2026 — the review gate + the
           manual push): the filled record in the channel's own
           field labels; the review action while it awaits
           review; after review, the copy-pack + referral-link +
           deal-link + record-push controls. Nothing pushes
           automatically, ever — the office copies the pack, opens
           the referral link, completes the channel
           registration, and records the deal link back here. */
        var channelRev = p.channelReview || '';
        var channelRows = [
          ['Company', p.company], ['Website', p.website], ['Industry', p.industry], ['Location', p.location],
          ['Staff count', p.staffCount == null ? '—' : String(p.staffCount)],
          ['Years in business', p.yearsInBusiness == null ? '—' : String(p.yearsInBusiness)],
          ['Systems', (p.systems && p.systems.length) ? p.systems.join(', ') : '—'],
          ['Lead source', p.leadSource], ['Lead source details', p.leadSourceDetails], ['Next steps', p.nextSteps],
          ['Main contact', [p.name, p.signerTitle, p.email, p.phone].filter(Boolean).join(' · ')],
          ['Additional contacts', (p.sellerContacts && p.sellerContacts.length) ? p.sellerContacts.map(function (c) { return [c.name, c.title, c.email, c.phone].filter(Boolean).join(' · '); }).join(' | ') : '—'],
          ['Deal amount', p.dealAmount == null ? '—' : fmtMoney(p.dealAmount)],
          ['Deal stage', p.dealStage], ['Channel Rep', p.channelRep],
          ['DCSA', [p.dcsaStatus, p.dcsaDate ? fmtDate(p.dcsaDate) : '', p.dcsaFee != null ? fmtMoney(p.dcsaFee) : '', p.dcsaLegalNameStatus, p.dcsaNameMismatch ? 'Name mismatch' : ''].filter(Boolean).join(' · ') || '—'],
          ['Manifest', [p.manifestStatus, p.manifestLink].filter(Boolean).join(' · ') || '—'],
          [t('admin_ds_review'), channelReviewLabel(p) + (p.channelPushedAt ? ' · ' + fmtDate(p.channelPushedAt) : '')],
          ['Channel deal', p.channelRef || '—']
        ].map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1] || '—') + '</td></tr>'; }).join('');
        var channelActs = '';
        if (channelRev === 'pending' || channelRev === '') channelActs += abtn('p-review', p.id, t('admin_ds_mark_reviewed'));
        if (channelRev === 'reviewed') {
          channelActs += abtn('p-copy-ds', p.id, t('admin_ds_copy_pack'), 'pp-btn-ghost');
          if (data.channelReferralLink) channelActs += ' <a class="pp-btn pp-btn-ghost" href="' + esc(data.channelReferralLink) + '" target="_blank" rel="noopener">' + esc(t('admin_ds_open_link')) + '</a>';
          channelActs += '<div style="margin-top:10px"><label class="pp-label">' + esc(t('admin_ds_ref_label')) + '</label><input class="pp-input" id="pp-ds-ref"><p class="pp-sub">' + esc(t('admin_ds_ref_hint')) + '</p></div>';
          channelActs += abtn('p-push', p.id, t('admin_ds_record_push'));
        }
        var channelCard = '<div class="pp-card"><h2 class="pp-h2">' + esc(t('admin_ds_title')) + '</h2>' +
          '<table class="pp-table"><tbody>' + channelRows + '</tbody></table>' +
          (channelActs ? '<div class="pp-actions">' + channelActs + '</div>' : '') + '</div>';
        /* This partner's referrals (Dec 8, 2026 — DrMorgan's
           order: click a partner, see ALL his referrals, and
           transfer any of them from here). Reads the referrals
           table, scoped to this partner only (contractorId ===
           this record). Each row carries the same review-then-
           push transfer action as the referral detail's External
           match card — review first, then push, never automatic;
           Boston Pain Center never appears as a transferable
           referral. The per-row push/fail inputs carry unique ids
           so the dispatch reads the row's own input. */
        var pRefs = referrals.filter(function (r) { return r.contractorId === p.id; });
        var pFcRow = ((data.overviewForecast || {}).byPartner || []).filter(function (bp) { return bp.contractorId === p.id; })[0];
        var pFc = pFcRow || (function () {
          var one = forecastOf([p], pRefs);
          return one.byPartner[0] || { referralCount: pRefs.length, pipelineValue: 0, projectedFees: 0 };
        })();
        var pRefRows = pRefs.map(function (r) {
          var m = dsMirrorOf(r);
          var bpc = isBpcReferral(r);
          var g = fcGross(r);
          var acts2 = abtn('r-view', r.id, t('admin_view'));
          if (!bpc) {
            if (m.state === 'awaiting_review' || m.state === 'failed') {
              acts2 += ' ' + abtn('ds-review', r.id, t('ds_review'));
            } else if (m.state === 'reviewed') {
              acts2 += ' <input class="pp-input" id="pp-ds-ref-' + esc(r.id) + '" placeholder="' + esc(t('ds_push_ref')) + '">' +
                abtn('ds-push', r.id, t('ds_push'), '', 'data-ref-input="pp-ds-ref-' + esc(r.id) + '" data-fail-input="pp-ds-fail-' + esc(r.id) + '"') +
                ' <input class="pp-input" id="pp-ds-fail-' + esc(r.id) + '" placeholder="' + esc(t('ds_fail_reason')) + '">' +
                abtn('ds-fail', r.id, t('ds_fail'), 'pp-btn-ghost', 'data-ref-input="pp-ds-ref-' + esc(r.id) + '" data-fail-input="pp-ds-fail-' + esc(r.id) + '"');
            }
          }
          return '<tr><td data-label="' + esc(t('admin_col_business')) + '">' + esc(r.businessName) + '</td><td data-label="' + esc(t('admin_col_stage')) + '">' + esc(r.pipelineStatus || 'added') + '</td><td data-label="' + esc(t('admin_col_fee_status')) + '">' + esc(r.status || 'registered') + '</td>' +
            '<td data-label="' + esc(t('ds_mirror_state')) + '">' + esc(t(DS_MIRROR_LABELS[m.state] || 'ds_state_awaiting')) + (bpc ? ' · ' + esc(t('ds_bpc_note')) : '') + '</td>' +
            '<td data-label="' + esc(t('fc_expected')) + '">' + (g === null ? '—' : fmtMoney(g)) + '</td><td data-label="' + esc(t('fc_projected_fee')) + '">' + (g === null ? '—' : fmtMoney(fcFee(g))) + '</td>' +
            '<td>' + acts2 + '</td></tr>';
        }).join('');
        var partnerRefsCard = '<div class="pp-card"><h2 class="pp-h2">' + esc(t('fc_partner_referrals')) + '</h2>' +
          '<p class="pp-sub">' + esc(t('fc_forecast')) + ': ' + fmtMoney(pFc.pipelineValue) + ' · ' + esc(t('fc_fees')) + ': ' + fmtMoney(pFc.projectedFees) + '</p>' +
          (pRefRows ? '<table class="pp-table pp-table-stack"><thead><tr><th>' + esc(t('admin_col_business')) + '</th><th>' + esc(t('admin_col_stage')) + '</th><th>' + esc(t('admin_col_fee_status')) + '</th><th>' + esc(t('ds_mirror_state')) + '</th><th>' + esc(t('fc_expected')) + '</th><th>' + esc(t('fc_projected_fee')) + '</th><th></th></tr></thead><tbody>' + pRefRows + '</tbody></table>' : '<p class="pp-sub">' + esc(t('fc_no_partner_referrals')) + '</p>') + '</div>';
        body = '<p>' + abtn('p-back', null, t('admin_back_partners'), 'pp-btn-ghost') + '</p>' +
          '<div class="pp-card"><h2 class="pp-h2">' + esc(p.name) + '</h2>' +
          '<p class="pp-p">' + esc(p.company || '') + (p.company ? ' · ' : '') + esc(p.email || '') + (p.phone ? ' · ' + esc(p.phone) : '') + '</p>' +
          '<table class="pp-table"><tbody>' +
          '<tr><td>' + esc(t('status')) + '</td><td>' + esc(p.status) + '</td></tr>' +
          '<tr><td>' + esc(t('admin_col_signin')) + '</td><td>' + signinState(p) + '</td></tr>' +
          '<tr><td>' + esc(t('agreement')) + '</td><td>' + esc(p.agreementStatus || 'pending') + (p.agreementSignedAt ? ' · ' + fmtDate(p.agreementSignedAt) : '') + '</td></tr>' +
          '<tr><td>' + esc(t('nda')) + '</td><td>' + esc(p.ndaStatus || 'pending') + '</td></tr>' +
          '<tr><td>' + esc(t('admin_col_clients')) + '</td><td>' + String(clientCount[p.id] || 0) + '</td></tr>' +
          '<tr><td>' + esc(t('admin_col_fees')) + '</td><td>' + fmtMoney(ft.earned || 0) + ' / ' + fmtMoney(ft.paid || 0) + '</td></tr>' +
          '<tr><td>' + esc(t('col_date')) + '</td><td>' + fmtDate(p.createdAt) + '</td></tr>' +
          (p.clientLink ? '<tr><td>' + esc(t('admin_client_link')) + '</td><td><code>' + esc(p.clientLink) + '</code></td></tr>' : '') +
          (p.inviteLink ? '<tr><td>' + esc(t('admin_invite_link')) + '</td><td><code>' + esc(p.inviteLink) + '</code></td></tr>' : '') +
          '</tbody></table>' +
          '<div class="pp-actions">' + acts + '</div>' +
          (state.adminLink ? '<div class="pp-linkbox"><code id="pp-admin-link">' + esc(state.adminLink) + '</code> ' + abtn('copy-admin-link', null, t('copy_link')) + '</div>' : '') +
          '</div>' + channelCard + partnerRefsCard;
      } else {
        /* List filter (Dec 8, 2026 Overview redesign): the stat
           cards navigate here filtered — active partners, or
           partners awaiting review. 'all' is the unfiltered list. */
        var pFilter = state.adminPartnersFilter || 'all';
        var shownPartners = partners.filter(function (p) {
          if (pFilter === 'active') return p.status === 'active';
          if (pFilter === 'pending_review') return p.channelReview === 'pending';
          return true;
        });
        var pFilterNote = pFilter === 'all' ? '' : '<p class="pp-sub">' + esc(t('fc_filtered')) + ': ' + esc(pFilter === 'active' ? t('admin_active') : t('admin_pending_review')) + ' ' + abtn('clear-filter', null, t('fc_show_all'), 'pp-btn-ghost') + '</p>';
        var partnerRows = shownPartners.map(function (p) {
          var ft2 = p.feeTotals || {};
          return '<tr><td data-label="' + esc(t('admin_col_partner')) + '">' + esc(p.name) + (p.company ? '<br><span class="pp-muted">' + esc(p.company) + '</span>' : '') + '</td>' +
            '<td data-label="' + esc(t('status')) + '">' + esc(p.status) +
            (p.channelReview === 'pending' ? ' · ' + esc(t('admin_review_pending')) : '') +
            (p.channelReview === 'reviewed' ? ' · ' + esc(t('admin_reviewed')) : '') +
            (p.channelReview === 'pushed' ? ' · ' + esc(t('admin_pushed')) : '') + '</td><td data-label="' + esc(t('admin_col_signin')) + '">' + signinState(p) + '</td>' +
            '<td data-label="' + esc(t('admin_col_clients')) + '">' + String(clientCount[p.id] || 0) + '</td>' +
            '<td data-label="' + esc(t('admin_col_fees')) + '">' + fmtMoney(ft2.earned || 0) + ' / ' + fmtMoney(ft2.paid || 0) + '</td>' +
            '<td data-label="' + esc(t('col_date')) + '">' + fmtDate(p.createdAt) + '</td><td>' + abtn('p-view', p.id, t('admin_view')) + '</td></tr>';
        }).join('');
        /* Register Partner (admin-only, Dec 8, 2026): the button
           and form live ONLY in this admin view — never in the
           partner-facing portal, never on a public page. The form
           mirrors the public signup fields exactly (same record
           shape, no invented fields) AND the company's
           channel detail fields 1:1, verified live Dec 8 in
           DrMorgan's channel portal (BPC + American Green
           Construction detail views) — Company, Website,
           Industry, Location, Staff count, Years in business,
           Systems (the eight channel values), Lead Source /
           Lead Source Details, Next steps, Seller contacts (the
           partner himself is the Main contact; one extra contact
           here). IEC-only fields stay IEC-only (sign-in, client
           link, invite link, agreement/NDA states, fees). The
           submit posts to the admin-gated admin-register-partner
           endpoint, which creates the invited record and sends
           the invitation in the same click, the Desk's one step.
           REVIEW GATE: the new record opens awaiting DrMorgan's
           review — nothing pushes to the channel on creation or
           automatically. */
        var regForm = '';
        if (state.adminRegister) {
          var regTypeOpts = ['Data network introductions', 'Clinical services', 'Consulting', 'Business services', 'Other']
            .map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('');
          var regSystems = ['Accounting', 'CRM', 'Email', 'File storage', 'Phone system', 'Support desk', 'Team chat', 'Other']
            .map(function (s) { return '<label class="pp-checkline"><input type="checkbox" class="pp-reg-sys" value="' + esc(s) + '"> ' + esc(s) + '</label>'; }).join('');
          regForm = '<div class="pp-card"><h2 class="pp-h2">' + esc(t('admin_register_partner')) + '</h2>' +
            '<p class="pp-p">' + esc(t('admin_register_hint')) + '</p>' +
            '<h3 class="pp-h3">' + esc(t('admin_reg_company_t')) + '</h3><div class="pp-form-grid">' +
            '<div><label class="pp-label">' + esc(t('admin_reg_company')) + '</label><input class="pp-input" id="pp-reg-company" required></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_website')) + '</label><input class="pp-input" id="pp-reg-website"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_industry')) + '</label><input class="pp-input" id="pp-reg-industry"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_location')) + '</label><input class="pp-input" id="pp-reg-location"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_staff')) + '</label><input class="pp-input" id="pp-reg-staff" type="number" min="0"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_years')) + '</label><input class="pp-input" id="pp-reg-years" type="number" min="0"></div>' +
            '</div><div><label class="pp-label">' + esc(t('admin_reg_systems')) + '</label>' + regSystems + '</div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_next')) + '</label><textarea class="pp-input" id="pp-reg-next" rows="2"></textarea></div>' +
            '<h3 class="pp-h3">' + esc(t('admin_reg_contact_t')) + '</h3><div class="pp-form-grid">' +
            '<div><label class="pp-label">' + esc(t('admin_reg_name')) + '</label><input class="pp-input" id="pp-reg-name" required></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_title')) + '</label><input class="pp-input" id="pp-reg-title"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_email')) + '</label><input class="pp-input" id="pp-reg-email" type="email" required></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_phone')) + '</label><input class="pp-input" id="pp-reg-phone"></div>' +
            '</div>' +
            '<h3 class="pp-h3">' + esc(t('admin_reg_ac_t')) + '</h3><div class="pp-form-grid">' +
            '<div><label class="pp-label">' + esc(t('admin_reg_ac_name')) + '</label><input class="pp-input" id="pp-reg-ac-name"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_ac_title')) + '</label><input class="pp-input" id="pp-reg-ac-title"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_ac_email')) + '</label><input class="pp-input" id="pp-reg-ac-email" type="email"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_ac_phone')) + '</label><input class="pp-input" id="pp-reg-ac-phone"></div>' +
            '</div>' +
            '<h3 class="pp-h3">' + esc(t('admin_reg_lead_t')) + '</h3><div class="pp-form-grid">' +
            '<div><label class="pp-label">' + esc(t('admin_reg_lead')) + '</label><input class="pp-input" id="pp-reg-lead"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_lead_details')) + '</label><input class="pp-input" id="pp-reg-lead-details"></div>' +
            '</div>' +
            '<h3 class="pp-h3">' + esc(t('admin_reg_iec_t')) + '</h3><div class="pp-form-grid">' +
            '<div><label class="pp-label">' + esc(t('admin_reg_type')) + '</label><select class="pp-input" id="pp-reg-type">' + regTypeOpts + '</select></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_street')) + '</label><input class="pp-input" id="pp-reg-street"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_city')) + '</label><input class="pp-input" id="pp-reg-city"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_state')) + '</label><input class="pp-input" id="pp-reg-state"></div>' +
            '<div><label class="pp-label">' + esc(t('admin_reg_zip')) + '</label><input class="pp-input" id="pp-reg-zip"></div>' +
            '</div><div><label class="pp-label">' + esc(t('admin_reg_notes')) + '</label><textarea class="pp-input" id="pp-reg-notes" rows="3"></textarea></div>' +
            '<div class="pp-actions">' + abtn('p-register-submit', null, t('admin_register_submit')) + ' ' + abtn('p-register-cancel', null, t('admin_register_cancel'), 'pp-btn-ghost') + '</div></div>';
        }
        body = '<div class="pp-actions">' + abtn('p-register', null, t('admin_register_partner')) + '</div>' + regForm + pFilterNote +
          (shownPartners.length
          ? '<div class="pp-card pp-card-table"><table class="pp-table pp-table-stack"><thead><tr><th>' + esc(t('admin_col_partner')) + '</th><th>' + esc(t('status')) + '</th><th>' + esc(t('admin_col_signin')) + '</th><th>' + esc(t('admin_col_clients')) + '</th><th>' + esc(t('admin_col_fees')) + '</th><th>' + esc(t('col_date')) + '</th><th></th></tr></thead><tbody>' + partnerRows + '</tbody></table></div>'
          : '<div class="pp-card"><p class="pp-sub">' + esc(t('admin_no_partners')) + '</p></div>');
      }
    }

    if (tab === 'referrals') {
      var rDetail = state.adminReferralId ? referrals.filter(function (r) { return r.id === state.adminReferralId; })[0] : null;
      if (rDetail) {
        var r = rDetail;
        var rp = byPartner[r.contractorId] || {};
        var stage = r.pipelineStatus || 'added';
        var stageIdx = pipeline.indexOf(stage);
        var nextStage = stageIdx >= 0 && stageIdx < pipeline.length - 1 ? pipeline[stageIdx + 1] : null;
        var FEE_ORDER = ['registered', 'agreement_signed', 'license_closed', 'fee_paid'];
        var feeStatus = r.status || 'registered';
        var feeIdx = FEE_ORDER.indexOf(feeStatus);
        var nextFee = feeIdx >= 0 && feeIdx < FEE_ORDER.length - 1 ? FEE_ORDER[feeIdx + 1] : null;
        body = '<p>' + abtn('r-back', null, t('admin_back_referrals'), 'pp-btn-ghost') + '</p>' +
          '<div class="pp-card"><h2 class="pp-h2">' + esc(r.businessName) + '</h2>' +
          '<p class="pp-p">' + esc(rp.name || '') + (rp.company ? ' · ' + esc(rp.company) : '') + ' · ' + esc(r.ownerName || '') + ' · ' + esc(r.ownerEmail || '') + '</p>' +
          '<table class="pp-table"><tbody>' +
          '<tr><td>' + esc(t('admin_col_stage')) + '</td><td>' + esc(stage) + '</td></tr>' +
          '<tr><td>' + esc(t('admin_col_fee_status')) + '</td><td>' + esc(feeStatus) + '</td></tr>' +
          '<tr><td>' + esc(t('col_approved')) + '</td><td>' + (r.approvedAmount != null ? fmtMoney(r.approvedAmount) : '—') + '</td></tr>' +
          '<tr><td>' + esc(t('col_fee')) + '</td><td>' + (r.feeAmount != null ? fmtMoney(r.feeAmount) : '—') + '</td></tr>' +
          '<tr><td>' + esc(t('fc_expected')) + '</td><td>' + (r.expectedGross != null ? fmtMoney(r.expectedGross) : esc(t('fc_no_value'))) + '</td></tr>' +
          '<tr><td>' + esc(t('fc_projected_fee')) + '</td><td>' + (r.expectedGross != null ? fmtMoney(fcFee(r.expectedGross)) : '—') + '</td></tr>' +
          '<tr><td>' + esc(t('col_date')) + '</td><td>' + fmtDate(r.createdAt) + '</td></tr>' +
          '</tbody></table>' +
          (nextStage ? '<div class="pp-actions"><label class="pp-label">' + esc(t('admin_evidence')) + '</label>' +
            '<input class="pp-input" id="pp-adv-evidence" type="text">' +
            abtn('r-advance-client', r.id, t('admin_advance_to') + ' ' + nextStage) + '</div>' : '<p class="pp-sub">' + esc(t('admin_stage_final')) + '</p>') +
          (nextFee ? '<div class="pp-actions">' +
            (nextFee === 'license_closed' ? '<label class="pp-label">' + esc(t('admin_owner_gross')) + '</label><input class="pp-input" id="pp-owner-gross" type="number" min="0" step="0.01">' : '') +
            abtn('r-advance-fee', r.id, t('admin_advance_fee_to') + ' ' + nextFee) + '</div>' : '') +
          '<div class="pp-actions"><label class="pp-label">' + esc(t('admin_set_approved')) + '</label>' +
          '<input class="pp-input" id="pp-approved-amount" type="number" min="0" step="0.01">' +
          abtn('r-set-amount', r.id, t('admin_save_amount')) + ' ' + abtn('r-clear-amount', r.id, t('admin_clear_amount'), 'pp-btn-ghost') + '</div>' +
          /* Expected value (Dec 8, 2026 Overview redesign): the
             office enters the forecast basis here. Hidden for
             Boston Pain Center — BPC never forecasts. */
          (isBpcReferral(r) ? '' : '<div class="pp-actions"><label class="pp-label">' + esc(t('fc_expected')) + '</label>' +
          '<input class="pp-input" id="pp-expected-gross" type="number" min="0" step="0.01">' +
          abtn('r-set-expected', r.id, t('fc_save_expected')) + ' ' + abtn('r-clear-expected', r.id, t('fc_clear_expected'), 'pp-btn-ghost') + '</div>') +
          dsAdminCard(r) +
          '</div>';
      } else {
        /* List filter (Dec 8, 2026 Overview redesign): the stat
           cards navigate here filtered by mirror state. */
        var rFilter = state.adminReferralsFilter || 'all';
        var shownReferrals = referrals.filter(function (r) {
          if (rFilter === 'all') return true;
          return dsMirrorOf(r).state === rFilter;
        });
        var rFilterNote = rFilter === 'all' ? '' : '<p class="pp-sub">' + esc(t('fc_filtered')) + ': ' + esc(t(DS_MIRROR_LABELS[rFilter] || 'ds_state_awaiting')) + ' ' + abtn('clear-filter', null, t('fc_show_all'), 'pp-btn-ghost') + '</p>';
        var referralRows = shownReferrals.map(function (r) {
          var p = byPartner[r.contractorId] || {};
          return '<tr><td data-label="' + esc(t('admin_col_business')) + '">' + esc(r.businessName) + '</td><td data-label="' + esc(t('admin_col_partner')) + '">' + esc(p.name || '') + (p.company ? ' · ' + esc(p.company) : '') + '</td>' +
            '<td data-label="' + esc(t('admin_col_stage')) + '">' + esc(r.pipelineStatus || 'added') + '</td><td data-label="' + esc(t('admin_col_fee_status')) + '">' + esc(r.status || 'registered') + '</td><td data-label="' + esc(t('ds_mirror_state')) + '">' + esc(t(DS_MIRROR_LABELS[dsMirrorOf(r).state] || 'ds_state_awaiting')) + '</td>' +
            '<td data-label="' + esc(t('col_fee')) + '">' + fmtMoney(r.feeAmount) + '</td><td data-label="' + esc(t('col_date')) + '">' + fmtDate(r.createdAt) + '</td><td>' + abtn('r-view', r.id, t('admin_view')) + '</td></tr>';
        }).join('');
        body = rFilterNote + (shownReferrals.length
          ? '<div class="pp-card pp-card-table"><table class="pp-table pp-table-stack"><thead><tr><th>' + esc(t('admin_col_business')) + '</th><th>' + esc(t('admin_col_partner')) + '</th><th>' + esc(t('admin_col_stage')) + '</th><th>' + esc(t('admin_col_fee_status')) + '</th><th>' + esc(t('ds_mirror_state')) + '</th><th>' + esc(t('col_fee')) + '</th><th>' + esc(t('col_date')) + '</th><th></th></tr></thead><tbody>' + referralRows + '</tbody></table></div>'
          : '<div class="pp-card"><p class="pp-sub">' + esc(t('admin_no_referrals')) + '</p></div>');
        if (holds.length) {
          body += '<h2 class="pp-h2">' + esc(t('admin_holds')) + '</h2><div class="pp-card pp-card-table"><table class="pp-table pp-table-stack"><tbody>' +
            holds.map(function (h) {
              var hp = byPartner[h.contractorId] || {};
              return '<tr><td data-label="' + esc(t('admin_col_business')) + '">' + esc(h.businessName) + '</td><td data-label="' + esc(t('admin_col_partner')) + '">' + esc(hp.name || '') + '</td><td data-label="' + esc(t('su_email')) + '">' + esc(h.ownerEmail || '') + '</td>' +
                '<td>' + abtn('h-credit', h.id, t('admin_credit')) + ' ' + abtn('h-dismiss', h.id, t('admin_dismiss'), 'pp-btn-ghost') + '</td></tr>';
            }).join('') + '</tbody></table></div>';
        }
      }
    }

    if (tab === 'fees') {
      var feeRows = partners.map(function (p) {
        var ft3 = p.feeTotals || {};
        return '<tr><td data-label="' + esc(t('admin_col_partner')) + '">' + esc(p.name) + '</td><td data-label="' + esc(t('admin_fee_earned')) + '">' + fmtMoney(ft3.earned || 0) + '</td><td data-label="' + esc(t('admin_fee_outstanding')) + '">' + fmtMoney(ft3.outstanding || 0) + '</td><td data-label="' + esc(t('admin_fee_paid')) + '">' + fmtMoney(ft3.paid || 0) + '</td></tr>';
      }).join('');
      body = '<div class="pp-stats">' + statCard(t('admin_fees_earned'), fmtMoney(feesEarned)) + statCard(t('admin_fees_paid'), fmtMoney(feesPaid)) + statCard(t('admin_fees_outstanding'), fmtMoney(feesEarned - feesPaid)) + '</div>' +
        '<div class="pp-card pp-card-table"><table class="pp-table pp-table-stack"><thead><tr><th>' + esc(t('admin_col_partner')) + '</th><th>' + esc(t('admin_fee_earned')) + '</th><th>' + esc(t('admin_fee_outstanding')) + '</th><th>' + esc(t('admin_fee_paid')) + '</th></tr></thead><tbody>' + feeRows + '</tbody></table></div>';
    }

    if (tab === 'materials') {
      var mats = state.adminMaterials || [];
      var cur = state.adminMaterial || null;
      body = '<div class="pp-card"><h2 class="pp-h2">' + esc(t('admin_materials')) + '</h2>' +
        (mats.length ? '<table class="pp-table"><tbody>' + mats.map(function (m) {
          return '<tr><td>' + esc(m.title) + '<br><span class="pp-muted">' + esc(m.meta || '') + '</span></td><td>' + abtn('m-view', m.id, t('admin_view')) + '</td></tr>';
        }).join('') + '</tbody></table>' : '<p class="pp-sub">' + esc(t('admin_loading')) + '</p>') + '</div>' +
        (cur ? '<div class="pp-card"><h2 class="pp-h2">' + esc(cur.title) + '</h2>' +
          '<div class="pp-actions">' + abtn('m-download', cur.id, t('admin_download')) + '</div>' +
          '<div class="pp-material">' + (cur.format === 'html' ? cur.content : '<pre class="pp-pre">' + esc(cur.text || cur.content || '') + '</pre>') + '</div></div>' : '');
    }

    var tabs = [['overview', 'admin_tab_overview'], ['partners', 'admin_partners'], ['referrals', 'admin_referrals'], ['fees', 'admin_tab_fees'], ['materials', 'admin_materials']];
    var nav = tabs.map(function (tb) {
      return '<button class="pp-nav-item' + (tab === tb[0] ? ' active' : '') + '" data-act="tab" data-id="' + tb[0] + '">' + esc(t(tb[1])) + '</button>';
    }).join('');
    root.innerHTML =
      '<div class="pp-app"><aside class="pp-side">' +
      '<div class="pp-brand"><img class="pp-brand-logo" src="/assets/iec-logo-light.png" alt="IEC, Inc."><div><div class="pp-brand-name">IEC, Inc.</div><div class="pp-brand-sub">' + esc(t('product')) + '</div></div></div>' +
      '<nav class="pp-nav">' + nav + '</nav>' +
      '<div class="pp-side-foot">' + esc(t('questions')) + ' <a href="mailto:info@iecincglobal.com">info@iecincglobal.com</a>' +
      '<br><button class="pp-linklike" data-act="signout">' + esc(t('sign_out')) + '</button></div>' +
      '</aside><main class="pp-main">' +
      '<div class="pp-topbar"><div class="pp-topbar-id"><span class="pp-topbar-name">' + esc(c.name) + '</span>' +
      (c.company ? '<span class="pp-topbar-co">' + esc(c.company) + '</span>' : '') + '</div></div>' +
      '<h1 class="pp-h1">' + esc(t('admin_title')) + '</h1>' +
      '<p class="pp-sub">' + esc(t('admin_sub')) + '</p>' +
      (state.adminMsg ? '<p class="pp-ok" id="pp-admin-msg">' + esc(state.adminMsg) + '</p>' : '') +
      (state.adminErr ? '<p class="pp-err" id="pp-admin-err">' + esc(state.adminErr) + '</p>' : '') +
      body +
      '<footer class="pp-footer"><strong>IEC, Inc.</strong><span>· ' + esc(t('product')) + '</span><span>·</span><a href="https://iecincglobal.com">iecincglobal.com</a></footer>' +
      '</main></div>';
    wireAdminActions(byPartner);
    if (tab === 'materials' && !state.adminMaterials) {
      api({ action: 'admin-materials' }, 'GET').then(function (res) {
        if (res.status === 200 && res.body && res.body.ok) { state.adminMaterials = res.body.materials; renderAdminView(); }
      }).catch(function () {});
    }
  }

  function adminRefresh(msg, err) {
    state.adminMsg = msg || null; state.adminErr = err || null;
    api({ action: 'admin-overview' }, 'GET').then(function (res) {
      if (res.status === 200 && res.body && res.body.ok) { state.admin = res.body; renderAdminView(); }
    }).catch(function () { renderAdminView(); });
  }
  function adminFail(res) {
    state.adminErr = t('admin_action_failed') + (res && res.body && res.body.error ? ' (' + res.body.error + ')' : '');
    state.adminMsg = null;
    renderAdminView();
  }
  function adminPost(action, body, msg) {
    body = body || {}; body.action = action;
    api(body).then(function (res) {
      if (res.status === 200 && res.body && res.body.ok) adminRefresh(msg);
      else adminFail(res);
    }).catch(function () { adminFail(null); });
  }

  function wireAdminActions(byPartner) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-act]'), function (el) {
      el.addEventListener('click', function () {
        var act = el.getAttribute('data-act');
        var id = el.getAttribute('data-id');
        var data = (state.admin || {});
        var partners = data.contractors || [];
        var referrals = data.referrals || [];
        var partner = partners.filter(function (x) { return x.id === id; })[0];
        var referral = referrals.filter(function (x) { return x.id === id; })[0];
        if (act === 'signout') { api({ action: 'logout' }).then(function () { location.hash = ''; location.reload(); }); return; }
        if (act === 'tab') { state.adminTab = id; state.adminPartnerId = null; state.adminReferralId = null; state.adminLink = null; state.adminRegister = null; state.adminPartnersFilter = 'all'; state.adminReferralsFilter = 'all'; renderAdminView(); return; }
        /* Stat-card navigation (Dec 8, 2026 Overview redesign):
           each Overview card lands on its matching filtered view
           — partners/referrals filtered, fees tab as-is. */
        if (act === 'stat') {
          var target = id || '';
          if (target === 'partners') { state.adminTab = 'partners'; state.adminPartnersFilter = 'all'; }
          else if (target === 'partners-active') { state.adminTab = 'partners'; state.adminPartnersFilter = 'active'; }
          else if (target === 'partners-pending') { state.adminTab = 'partners'; state.adminPartnersFilter = 'pending_review'; }
          else if (target === 'referrals') { state.adminTab = 'referrals'; state.adminReferralsFilter = 'all'; }
          else if (target === 'referrals-awaiting') { state.adminTab = 'referrals'; state.adminReferralsFilter = 'awaiting_review'; }
          else if (target === 'referrals-pushed') { state.adminTab = 'referrals'; state.adminReferralsFilter = 'pushed'; }
          else if (target === 'fees') { state.adminTab = 'fees'; }
          else { state.adminTab = 'overview'; }
          state.adminPartnerId = null; state.adminReferralId = null; state.adminLink = null; state.adminRegister = null;
          renderAdminView(); return;
        }
        if (act === 'clear-filter') { state.adminPartnersFilter = 'all'; state.adminReferralsFilter = 'all'; renderAdminView(); return; }
        if (act === 'p-view') { state.adminTab = 'partners'; state.adminPartnerId = id; state.adminLink = null; renderAdminView(); return; }
        if (act === 'p-back') { state.adminPartnerId = null; state.adminLink = null; state.adminRegister = null; renderAdminView(); return; }
        if (act === 'r-view') { state.adminTab = 'referrals'; state.adminReferralId = id; renderAdminView(); return; }
        if (act === 'r-back') { state.adminReferralId = null; renderAdminView(); return; }
        if (act === 'copy-admin-link') { copyText(state.adminLink, t('link_copied')); return; }
        if (act === 'p-copy-client' && partner) { copyText(partner.clientLink, t('link_copied')); return; }
        if (act === 'p-copy-invite' && partner) { copyText(partner.inviteLink, t('link_copied')); return; }
        if (act === 'p-send-invite') { adminPost('send-invitation', { contractorId: id }, t('admin_done_invite')); return; }
        if (act === 'p-mint-link') {
          var b = { action: 'invite', contractorId: id };
          api(b).then(function (res) {
            if (res.status === 200 && res.body && res.body.ok) { state.adminLink = res.body.activationUrl; state.adminMsg = t('admin_done_link'); renderAdminView(); }
            else adminFail(res);
          }).catch(function () { adminFail(null); });
          return;
        }
        if (act === 'p-set-agreement') { adminPost('set-agreement', { contractorId: id, signed: true }, t('admin_done')); return; }
        if (act === 'p-set-nda') { adminPost('set-nda', { contractorId: id, signed: true }, t('admin_done')); return; }
        if (act === 'p-reset-pw') { adminPost('admin-reset-password', { contractorId: id }, t('admin_done_reset')); return; }
        if (act === 'p-pause') { adminPost('set-status', { contractorId: id, status: 'paused' }, t('admin_done')); return; }
        if (act === 'p-resume') { adminPost('set-status', { contractorId: id, status: 'active' }, t('admin_done')); return; }
        if (act === 'p-revoke') { adminPost('set-status', { contractorId: id, status: 'revoked' }, t('admin_done')); return; }
        if (act === 'p-delete') {
          if (!window.confirm(t('admin_delete_confirm'))) return;
          adminPost('admin-delete-contractor', { contractorId: id, confirm: true }, t('admin_done_deleted'));
          return;
        }
        if (act === 'p-register') { state.adminRegister = true; renderAdminView(); return; }
        if (act === 'p-register-cancel') { state.adminRegister = false; renderAdminView(); return; }
        if (act === 'p-register-submit') {
          var val = function (fid) { var el = document.getElementById(fid); return el ? el.value : ''; };
          var sysChecked = Array.prototype.slice.call(document.querySelectorAll('.pp-reg-sys:checked')).map(function (c) { return c.value; });
          var acName = val('pp-reg-ac-name'), acTitle = val('pp-reg-ac-title'), acEmail = val('pp-reg-ac-email'), acPhone = val('pp-reg-ac-phone');
          api({
            action: 'admin-register-partner',
            name: val('pp-reg-name'), company: val('pp-reg-company'), email: val('pp-reg-email'),
            phone: val('pp-reg-phone'), title: val('pp-reg-title'), contractorType: val('pp-reg-type'),
            street: val('pp-reg-street'), city: val('pp-reg-city'), state: val('pp-reg-state'), zip: val('pp-reg-zip'),
            website: val('pp-reg-website'), notes: val('pp-reg-notes'),
            industry: val('pp-reg-industry'), location: val('pp-reg-location'),
            staffCount: val('pp-reg-staff'), yearsInBusiness: val('pp-reg-years'),
            systems: sysChecked,
            sellerContacts: (acName || acTitle || acEmail || acPhone) ? [{ name: acName, title: acTitle, email: acEmail, phone: acPhone }] : [],
            leadSource: val('pp-reg-lead'), leadSourceDetails: val('pp-reg-lead-details'),
            nextSteps: val('pp-reg-next')
          }).then(function (res) {
            if (res.status === 200 && res.body && res.body.ok) {
              state.adminRegister = false;
              if (res.body.emailed) adminRefresh(t('admin_done_registered'));
              else adminRefresh(null, t('admin_registered_no_email'));
            } else adminFail(res);
          }).catch(function () { adminFail(null); });
          return;
        }
        if (act === 'p-review') {
          api({ action: 'admin-review-partner', contractorId: id }).then(function (res) {
            if (res.status === 200 && res.body && res.body.ok) adminRefresh(t('admin_done_reviewed'));
            else adminFail(res);
          }).catch(function () { adminFail(null); });
          return;
        }
        if (act === 'p-copy-ds') {
          var dp = byPartner[id];
          if (dp) copyText(channelPack(dp), t('admin_ds_copied'));
          return;
        }
        if (act === 'p-push') {
          var refEl = document.getElementById('pp-ds-ref');
          var ref = refEl ? refEl.value.trim() : '';
          if (!ref) { toast(t('admin_ds_ref_required')); return; }
          api({ action: 'admin-push-partner', contractorId: id, channelRef: ref }).then(function (res) {
            if (res.status === 200 && res.body && res.body.ok) adminRefresh(t('admin_done_pushed'));
            else adminFail(res);
          }).catch(function () { adminFail(null); });
          return;
        }
        if (act === 'p-reactivate') {
          var b2 = { action: 'reactivate', contractorId: id };
          api(b2).then(function (res) {
            if (res.status === 200 && res.body && res.body.ok) { state.adminLink = res.body.activationUrl; adminRefresh(t('admin_done')); }
            else adminFail(res);
          }).catch(function () { adminFail(null); });
          return;
        }
        if (act === 'r-advance-client' && referral) {
          var pipeline = data.pipeline || [];
          var stage = referral.pipelineStatus || 'added';
          var idx = pipeline.indexOf(stage);
          var next = idx >= 0 && idx < pipeline.length - 1 ? pipeline[idx + 1] : null;
          var ev = document.getElementById('pp-adv-evidence');
          if (next) adminPost('advance-client', { referralId: id, status: next, evidence: ev ? ev.value : '' }, t('admin_done'));
          return;
        }
        if (act === 'r-advance-fee' && referral) {
          var FEE_ORDER = ['registered', 'agreement_signed', 'license_closed', 'fee_paid'];
          var fs = referral.status || 'registered';
          var fi = FEE_ORDER.indexOf(fs);
          var nf = fi >= 0 && fi < FEE_ORDER.length - 1 ? FEE_ORDER[fi + 1] : null;
          var body = { referralId: id, status: nf };
          if (nf === 'license_closed') {
            var og = document.getElementById('pp-owner-gross');
            body.ownerGross = og ? Number(og.value) : 0;
          }
          if (nf) adminPost('advance-referral', body, t('admin_done'));
          return;
        }
        if (act === 'r-set-amount') {
          var amt = document.getElementById('pp-approved-amount');
          adminPost('set-approved-amount', { referralId: id, amount: amt ? Number(amt.value) : 0 }, t('admin_done'));
          return;
        }
        if (act === 'r-clear-amount') { adminPost('set-approved-amount', { referralId: id, amount: null }, t('admin_done')); return; }
        if (act === 'r-set-expected') {
          var eg = document.getElementById('pp-expected-gross');
          adminPost('set-expected-gross', { referralId: id, amount: eg ? Number(eg.value) : 0 }, t('admin_done'));
          return;
        }
        if (act === 'r-clear-expected') { adminPost('set-expected-gross', { referralId: id, amount: null }, t('admin_done')); return; }
        if (act === 'ds-review') { adminPost('mirror-review', { referralId: id }, t('admin_done')); return; }
        /* Push/fail read the row's own input when the button
           names one (partner-detail rows carry per-row inputs);
           otherwise the referral-detail input. */
        if (act === 'ds-push') { var refInputId = el.getAttribute('data-ref-input') || 'pp-ds-ref'; var refEl = document.getElementById(refInputId); adminPost('mirror-push', { referralId: id, externalRef: refEl ? refEl.value : '' }, t('admin_done')); return; }
        if (act === 'ds-fail') { var failInputId = el.getAttribute('data-fail-input') || 'pp-ds-fail-reason'; var reasonEl = document.getElementById(failInputId); adminPost('mirror-fail', { referralId: id, reason: reasonEl ? reasonEl.value : '' }, t('admin_done')); return; }
        if (act === 'ds-change-apply' || act === 'ds-change-reject') { adminPost('review-mirror-change', { referralId: state.adminReferralId, requestId: id, decision: act === 'ds-change-apply' ? 'applied' : 'rejected' }, t('admin_done')); return; }
        if (act === 'h-credit') { adminPost('resolve-hold', { holdId: id, decision: 'credit' }, t('admin_done')); return; }
        if (act === 'h-dismiss') { adminPost('resolve-hold', { holdId: id, decision: 'dismiss' }, t('admin_done')); return; }
        if (act === 'm-view') {
          api({ action: 'admin-material', id: id }, 'GET').then(function (res) {
            if (res.status === 200 && res.body && res.body.ok) { state.adminMaterial = res.body.material; renderAdminView(); }
            else adminFail(res);
          }).catch(function () { adminFail(null); });
          return;
        }
        if (act === 'm-download' && state.adminMaterial) {
          var m = state.adminMaterial;
          var content = m.format === 'html' ? m.content : (m.text || m.content || '');
          var blob = new Blob([content], { type: m.format === 'html' ? 'text/html' : 'text/plain' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = m.id + (m.format === 'html' ? '.html' : '.txt');
          document.body.appendChild(a); a.click(); a.remove();
          return;
        }
      });
    });
  }

  /* ------------------------- views ------------------------- */
  function statCard(label, value, note, act, id) {
    var inner = '<div class="pp-stat-label">' + esc(label) + '</div><div class="pp-stat-value">' + esc(value) + '</div>' +
      (note ? '<div class="pp-stat-note">' + esc(note) + '</div>' : '');
    /* Clickable stat (Dec 8, 2026 Overview redesign): with an
       action the card is a button that navigates to its matching
       filtered view; without one it stays a plain figure. */
    if (act) return '<button type="button" class="pp-stat pp-stat-link" data-act="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' + inner + '</button>';
    return '<div class="pp-stat">' + inner + '</div>';
  }
  function viewDashboard(me) {
    var c = me.contractor;
    var fs = me.fastStart || {};
    var steps = [
      { done: !!fs.agreementAccepted, label: t('fs_agreement') },
      { done: false, label: t('fs_link'), linkText: t('copy_link'), action: 'copy' },
      { done: false, label: t('fs_education'), linkText: t('open_resources'), action: 'resources' },
      { done: !!fs.payoutsSet, label: t('fs_payouts'), linkText: t('go_settings'), action: 'settings' }
    ];
    var currentMarked = false;
    var stepsHtml = steps.map(function (s, i) {
      var right = '';
      if (!s.done && s.action === 'copy') right = '<button class="pp-btn pp-btn-small" id="pp-copy-link-2">' + esc(s.linkText) + '</button>';
      if (!s.done && s.action === 'resources') right = '<a class="pp-btn pp-btn-small" href="#/resources">' + esc(s.linkText) + '</a>';
      if (!s.done && s.action === 'settings') right = '<a class="pp-btn pp-btn-small" href="#/settings">' + esc(s.linkText) + '</a>';
      var isCurrent = !s.done && !currentMarked;
      if (isCurrent) { currentMarked = true; right = '<span class="pp-next-pill">' + esc(t('next_step')) + '</span>' + right; }
      return '<li class="' + (s.done ? 'done' : '') + (isCurrent ? ' current' : '') + '"><span class="pp-check">' + (s.done ? '✓' : String(i + 1)) + '</span><span class="pp-step-label">' + esc(s.label) + '</span>' + right + '</li>';
    }).join('');
    var html = '<h1 class="pp-h1">' + esc(t('welcome')) + ', ' + esc(c.name) + '</h1>' +
      '<p class="pp-sub">' + esc(c.company || '') + ' · ' + esc(t('agreement')) + ': ' + esc(c.agreementStatus === 'signed' ? t('signed') : t('pending')) +
      ' · ' + esc(t('nda')) + ': ' + esc(c.ndaStatus === 'signed' ? t('signed') : t('pending')) + '</p>';
    var aLine = agreementLine(me);
    html += '<div class="pp-card"><h2 class="pp-h2">' + esc(t('fast_start')) + '</h2><ol class="pp-steps">' + stepsHtml + '</ol>' +
      (aLine ? '<p class="pp-p pp-muted">' + esc(aLine) + '</p>' : '') + docButtons(me) + '</div>';
    html += '<div class="pp-stats">' +
      statCard(t('stat_referrals'), String((me.clients || []).length)) +
      statCard(t('stat_projected'), fmtMoney(me.earnings.projected)) +
      statCard(t('stat_payable'), fmtMoney(me.earnings.payable)) +
      statCard(t('stat_paid'), fmtMoney(me.earnings.paid)) + '</div>';
    if (state.displayLink) html += '<div class="pp-card pp-linkcard"><h2 class="pp-h2">' + esc(t('your_client_link')) + '</h2>' +
      '<p class="pp-p">' + esc(t('link_expl')) + '</p>' +
      '<div class="pp-linkrow"><label class="pp-label">' + esc(t('your_link')) + '</label>' +
      '<div class="pp-linkbox"><code id="pp-client-link">' + esc(state.displayLink) + '</code>' +
      '<button class="pp-btn" id="pp-copy-link">' + esc(t('copy_link')) + '</button></div></div>' +
      '<div class="pp-qr" id="pp-qr-box"></div>' +
      '<label class="pp-label">' + esc(t('email_template')) + '</label>' +
      '<div class="pp-template">' + esc(state.displayEmail ? (state.displayEmail.subject + '\n\n' + state.displayEmail.body) : '') + '</div>' +
      '<button class="pp-btn pp-btn-ghost" id="pp-copy-email">' + esc(t('copy_email')) + '</button></div>';
    html += '<div class="pp-card"><h2 class="pp-h2">' + esc(t('edu_highlights')) + '</h2><div class="pp-res-grid">' +
      '<div class="pp-res"><h3>' + esc(t('edu_film_t')) + '</h3><p>' + esc(t('edu_film_d')) + '</p>' +
      '<video class="pp-video" controls preload="none" poster="/media/iec-partner-program-video-poster.jpg" src="/media/iec-partner-program-video.mp4"></video></div>' +
      '<div class="pp-res"><h3>' + esc(t('edu_webinar_t')) + '</h3><p>' + esc(t('edu_webinar_d')) + '</p><a class="pp-btn pp-btn-ghost" href="#/resources">' + esc(t('open_resources')) + '</a></div>' +
      '<div class="pp-res"><h3>' + esc(t('edu_guides_t')) + '</h3><p>' + esc(t('edu_guides_d')) + '</p><a class="pp-btn pp-btn-ghost" href="#/resources">' + esc(t('open_resources')) + '</a></div>' +
      '</div></div>';
    setTimeout(function () {
      var b2 = document.getElementById('pp-copy-link-2');
      if (b2) b2.addEventListener('click', function () { copyText(state.displayLink, t('link_copied')); });
      var box = document.getElementById('pp-qr-box');
      if (box) {
        if (DEMO) box.innerHTML = DEMO_QR + '<div class="pp-qr-hint">' + esc(t('qr_hint')) + '</div>';
        else {
          fetch('/api/contractors?action=client-link-qr&form=portal', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (svg) {
            box.innerHTML = svg + '<div class="pp-qr-hint">' + esc(t('qr_hint')) + '</div>';
          }).catch(function () {});
        }
      }
    }, 0);
    return html;
  }
  function clientStage(c) { return c.pipelineStatus || c.status || 'added'; }
  function viewReferrals(me) {
    var rows = (me.clients || []).map(function (c) {
      return '<tr class="pp-rowlink" data-id="' + esc(c.id) + '"><td data-label="' + esc(t('col_business')) + '">' + esc(c.businessName) + '</td><td data-label="' + esc(t('col_type')) + '">' + esc(indLabel(c.industry)) + '</td>' +
        '<td data-label="' + esc(t('col_stage')) + '"><span class="pp-pill">' + esc(stageLabel(clientStage(c))) + '</span></td>' +
        '<td data-label="' + esc(t('col_contact')) + '">' + esc(c.ownerName || '') + '</td><td data-label="' + esc(t('col_date')) + '">' + esc(fmtDate(c.createdAt)) + '</td>' +
        '<td data-label="' + esc(t('col_approved')) + '">' + (c.amountApproved ? esc(fmtMoney(c.approvedAmount)) : '—') + '</td>' +
        '<td data-label="' + esc(t('col_fee')) + '">' + (c.feeAmount != null ? esc(fmtMoney(c.feeAmount)) : '—') + '</td></tr>';
    }).join('');
    var html = '<h1 class="pp-h1">' + esc(t('referrals_title')) + '</h1><p class="pp-sub">' + esc(t('referrals_sub')) + '</p>';
    if (!me.clients || !me.clients.length) html += '<div class="pp-card pp-empty"><p>' + esc(t('no_clients')) + '</p>' +
      (!me.frozen ? '<button class="pp-btn" id="pp-empty-add">' + esc(t('add_client')) + '</button>' : '') + '</div>';
    else html += '<div class="pp-card pp-card-table"><table class="pp-table pp-table-stack"><thead><tr><th>' + esc(t('col_business')) + '</th><th>' + esc(t('col_type')) + '</th><th>' + esc(t('col_stage')) + '</th><th>' + esc(t('col_contact')) + '</th><th>' + esc(t('col_date')) + '</th><th>' + esc(t('col_approved')) + '</th><th>' + esc(t('col_fee')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    if (!me.frozen) html += qualificationHtml() + addClientHtml(me);
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('.pp-rowlink'), function (tr) {
        tr.addEventListener('click', function () { go('referrals', tr.getAttribute('data-id')); });
      });
      var ea = document.getElementById('pp-empty-add');
      if (ea) ea.addEventListener('click', function () {
        var q = document.getElementById('pp-qual-card');
        if (q) q.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }, 0);
    return html;
  }
  function qualificationHtml() {
    var bandOpts = BANDS.map(function (b) { return '<option value="' + b + '">' + esc(bandLabel(b)) + '</option>'; }).join('');
    var indOpts = INDUSTRIES.map(function (i) { return '<option value="' + i + '">' + esc(indLabel(i)) + '</option>'; }).join('');
    return '<div class="pp-card" id="pp-qual-card"><h2 class="pp-h2">' + esc(t('qual_title')) + '</h2>' +
      '<p class="pp-p">' + esc(t('qual_expl')) + '</p>' +
      '<div class="pp-form-grid">' +
      '<div><label class="pp-label">' + esc(t('qual_band')) + '</label><select class="pp-input" id="pp-qual-band">' + bandOpts + '</select></div>' +
      '<div><label class="pp-label">' + esc(t('qual_industry')) + '</label><select class="pp-input" id="pp-qual-industry">' + indOpts + '</select></div>' +
      '</div><button class="pp-btn" id="pp-qual-go">' + esc(t('qual_continue')) + '</button>' +
      '<p class="pp-error" id="pp-qual-fail" hidden>' + esc(t('qual_fail')) + '</p></div>';
  }
  function addClientHtml(me) {
    var indOpts = INDUSTRIES.map(function (i) { return '<option value="' + i + '">' + esc(indLabel(i)) + '</option>'; }).join('');
    var sections = (me.questionnaireSections || []).map(function (sec) {
      var fields = sec.fields.map(function (f) {
        var input;
        if (f.type === 'select') {
          input = '<select class="pp-input" data-qkey="' + esc(f.key) + '"><option value=""></option>' +
            f.options.map(function (o) { return '<option value="' + esc(o.value) + '">' + esc(LANG === 'es' && o.labelEs ? o.labelEs : o.label) + '</option>'; }).join('') + '</select>';
        } else if (f.type === 'number') {
          input = '<input class="pp-input" type="number" min="0" step="1" data-qkey="' + esc(f.key) + '">';
        } else {
          input = '<input class="pp-input" type="text" data-qkey="' + esc(f.key) + '">';
        }
        return '<div><label class="pp-label">' + esc(LANG === 'es' && f.labelEs ? f.labelEs : f.label) + '</label>' + input + '</div>';
      }).join('');
      return '<h3 class="pp-h3">' + esc(LANG === 'es' && sec.titleEs ? sec.titleEs : sec.title) + '</h3><div class="pp-form-grid">' + fields + '</div>';
    }).join('');
    return '<div class="pp-card" id="pp-add-card" hidden><h2 class="pp-h2">' + esc(t('add_client')) + '</h2>' +
      '<p class="pp-p">' + esc(t('add_expl')) + '</p>' +
      '<div class="pp-form-grid">' +
      '<div><label class="pp-label">' + esc(t('f_business')) + '</label><input class="pp-input" id="pp-f-business"></div>' +
      '<div><label class="pp-label">' + esc(t('f_owner')) + '</label><input class="pp-input" id="pp-f-owner"></div>' +
      '<div><label class="pp-label">' + esc(t('f_email')) + '</label><input class="pp-input" id="pp-f-email" type="email"></div>' +
      '<div><label class="pp-label">' + esc(t('business_type')) + '</label><select class="pp-input" id="pp-f-industry">' + indOpts + '</select></div>' +
      '<div><label class="pp-label">' + esc(t('f_locations')) + '</label><input class="pp-input" id="pp-f-locations" type="number" min="0" step="1"></div>' +
      '<div><label class="pp-label">' + esc(t('f_employees')) + '</label><input class="pp-input" id="pp-f-employees" type="number" min="0" step="1"></div>' +
      '<div><label class="pp-label">' + esc(t('f_systems')) + '</label><input class="pp-input" id="pp-f-systems"></div>' +
      '<div><label class="pp-label">' + esc(t('f_years')) + '</label><input class="pp-input" id="pp-f-years" type="number" min="0" step="1"></div>' +
      '</div>' +
      '<h3 class="pp-h3">' + esc(t('q_title')) + '</h3><p class="pp-p">' + esc(t('q_expl')) + '</p>' + sections +
      '<p class="pp-error" id="pp-add-error" hidden></p><p class="pp-ok" id="pp-add-ok" hidden></p>' +
      '<button class="pp-btn" id="pp-add-submit">' + esc(t('add_this')) + '</button></div>';
  }
  function bindQualification() {
    var goBtn = document.getElementById('pp-qual-go');
    if (!goBtn) return;
    goBtn.addEventListener('click', function () {
      var band = document.getElementById('pp-qual-band').value;
      var industry = document.getElementById('pp-qual-industry').value;
      var fail = document.getElementById('pp-qual-fail');
      if (band === 'under-20' && EXEMPT.indexOf(industry) < 0) {
        fail.hidden = false;
        document.getElementById('pp-add-card').hidden = true;
        return;
      }
      fail.hidden = true;
      state.qual = { band: band, industry: industry };
      var ind = document.getElementById('pp-f-industry');
      if (ind) ind.value = industry;
      document.getElementById('pp-add-card').hidden = false;
      document.getElementById('pp-add-card').scrollIntoView({ behavior: 'smooth' });
    });
  }
  function bindAddClient() {
    var btn = document.getElementById('pp-add-submit');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (DEMO) { toast(t('demo_blocked')); return; }
      var err = document.getElementById('pp-add-error');
      var ok = document.getElementById('pp-add-ok');
      err.hidden = true; ok.hidden = true;
      /* The qualification gate answers are required (the API
         refuses an add without them) — never submit without
         them; send the partner back to the gate instead. */
      if (!state.qual) {
        err.textContent = t('err_fields'); err.hidden = false;
        document.getElementById('pp-add-card').hidden = true;
        return;
      }
      var answers = {};
      Array.prototype.forEach.call(document.querySelectorAll('[data-qkey]'), function (el) {
        if (el.value !== '') answers[el.getAttribute('data-qkey')] = el.value;
      });
      var payload = {
        action: 'register-referral',
        businessName: document.getElementById('pp-f-business').value,
        ownerName: document.getElementById('pp-f-owner').value,
        ownerEmail: document.getElementById('pp-f-email').value,
        industry: document.getElementById('pp-f-industry').value,
        locations: document.getElementById('pp-f-locations').value,
        employees: document.getElementById('pp-f-employees').value,
        systems: document.getElementById('pp-f-systems').value,
        yearsRecords: document.getElementById('pp-f-years').value,
        questionnaireAnswers: Object.keys(answers).length ? answers : undefined,
        deskStaffBand: state.qual ? state.qual.band : undefined
      };
      btn.disabled = true; btn.textContent = t('adding');
      api(payload).then(function (res) {
        btn.disabled = false; btn.textContent = t('add_this');
        if (res.status === 200 && res.body.ok) {
          ok.textContent = t('added_ok'); ok.hidden = false;
          refresh();
        } else {
          var e = (res.body && res.body.error) || '';
          err.textContent = e === 'nda_required' || e === 'agreement_required' ? t('err_nda')
            : e === 'already_registered' ? t('err_already')
            : e === 'identifier_in_answers' || e === 'identifier_in_field' ? t('err_identifier')
            : e === 'not_qualified' ? t('qual_fail')
            : res.status === 401 ? t('err_session')
            : e === 'invalid_fields' ? t('err_fields') : t('err_generic');
          err.hidden = false;
        }
      }).catch(function () { btn.disabled = false; btn.textContent = t('add_this'); err.textContent = t('err_generic'); err.hidden = false; });
    });
  }

  function viewClient(me, id) {
    var c = null;
    (me.clients || []).forEach(function (x) { if (x.id === id) c = x; });
    if (!c) return '<p class="pp-sub"><a href="#/referrals">' + esc(t('back_referrals')) + '</a></p>';
    var reached = {};
    (c.history || []).forEach(function (h) { reached[h.status] = h.at; });
    if (!Object.keys(reached).length && c.createdAt) reached.added = c.createdAt;
    var currentIdx = STAGES.indexOf(clientStage(c));
    var checklist = STAGES.map(function (s, i) {
      var done = reached[s] != null || i < currentIdx;
      var current = i === currentIdx && !reached[s];
      return '<li class="' + (done ? 'done' : current ? 'current' : '') + '"><span class="pp-num">' + (i + 1) + '</span><span class="pp-step-label">' + esc(stageLabel(s)) + '</span>' +
        (reached[s] ? '<span class="pp-step-date">' + esc(fmtDate(reached[s])) + '</span>' : '') + '</li>';
    }).join('');
    var timeline = (c.history || []).map(function (h) {
      return '<li><span class="pp-tl-dot"></span><div><div class="pp-tl-status">' + esc(stageLabel(h.status)) + '</div>' +
        '<div class="pp-tl-date">' + esc(fmtDate(h.at)) + (h.note ? ' · ' + esc(h.note) : '') + '</div></div></li>';
    }).join('');
    var amount = c.amountApproved
      ? '<div class="pp-amount">' + esc(fmtMoney(c.approvedAmount)) + '</div>'
      : '<p class="pp-p">' + esc(t('amount_pending')) + '</p>';
    var fee = c.feeAmount != null
      ? '<p class="pp-p">' + esc(tf('fee_line', { gross: fmtMoney(c.ownerGross), fee: fmtMoney(c.feeAmount) })) +
        (c.feePaidAt ? esc(tf('fee_paid_on', { date: fmtDate(c.feePaidAt) })) : esc(t('fee_due'))) + '</p>'
      : '<p class="pp-p">' + esc(t('fee_none')) + '</p>';
    var facts = [
      [t('owner_contact'), (c.ownerName || '') + (c.ownerEmail ? ' · ' + c.ownerEmail : '')],
      [t('business_type'), indLabel(c.industry)],
      [t('registered_through'), c.source === 'link' ? t('through_link') : t('through_you')],
      [t('locations'), c.locations], [t('employees'), c.employees],
      [t('desk_staff'), c.deskStaffBand ? bandLabel(c.deskStaffBand) : null],
      [t('systems'), c.systems], [t('years_records'), c.yearsRecords], [t('added_on'), fmtDate(c.createdAt)]
    ].filter(function (f) { return f[1] != null && f[1] !== ''; })
      .map(function (f) { return '<div class="pp-fact"><div class="pp-fact-k">' + esc(f[0]) + '</div><div class="pp-fact-v">' + esc(f[1]) + '</div></div>'; }).join('');
    var answers = '';
    if (c.questionnaireAnswers) {
      var rows = [];
      (me.questionnaireSections || []).forEach(function (sec) {
        sec.fields.forEach(function (f) {
          var v = c.questionnaireAnswers[f.key];
          if (v == null || v === '') return;
          var disp = v;
          if (f.type === 'select') {
            var opt = (f.options || []).filter(function (o) { return o.value === v; })[0];
            if (opt) disp = LANG === 'es' && opt.labelEs ? opt.labelEs : opt.label;
          }
          rows.push('<div class="pp-fact"><div class="pp-fact-k">' + esc(LANG === 'es' && f.labelEs ? f.labelEs : f.label) + '</div><div class="pp-fact-v">' + esc(disp) + '</div></div>');
        });
      });
      answers = rows.length ? '<h3 class="pp-h3">' + esc(t('answers')) + '</h3><div class="pp-facts">' + rows.join('') + '</div>' : '';
    }
    var qBlock = '';
    if (!me.frozen && clientStage(c) === 'added') {
      qBlock = '<div class="pp-card"><h3 class="pp-h3">' + esc(t('send_q')) + '</h3>' +
        '<p class="pp-p"><a class="pp-btn pp-btn-ghost" href="/questionnaire-form.html?segment=' + esc(c.industry) + '&amp;for=' + esc(c.id) + '" target="_blank" rel="noopener">' + esc(t('open_q')) + '</a> ' +
        '<button class="pp-btn" id="pp-i-sent" data-id="' + esc(c.id) + '">' + esc(t('i_sent_q')) + '</button></p></div>';
    }
    if (c.questionnaireSubmissionId) qBlock += '<p class="pp-ok">' + esc(tf('q_ref', { ref: c.questionnaireSubmissionId })) + '</p>';
    return '<p class="pp-sub"><a href="#/referrals">' + esc(t('back_referrals')) + '</a></p>' +
      '<h1 class="pp-h1">' + esc(c.businessName) + '</h1>' +
      '<p class="pp-sub"><span class="pp-pill">' + esc(stageLabel(clientStage(c))) + '</span></p>' +
      '<div class="pp-grid2"><div class="pp-card"><h2 class="pp-h2">' + esc(t('stage_progress')) + '</h2><ol class="pp-checklist">' + checklist + '</ol></div>' +
      '<div><div class="pp-card"><h2 class="pp-h2">' + esc(t('amount_approved')) + '</h2>' + amount +
      '<h3 class="pp-h3">' + esc(t('your_fee')) + '</h3>' + fee + '</div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('timeline')) + '</h2><ul class="pp-timeline">' + timeline + '</ul></div></div></div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('profile')) + '</h2><div class="pp-facts">' + facts + '</div>' + answers + '</div>' + qBlock;
  }
  function viewEarnings(me) {
    var e = me.earnings;
    var bands = (me.schedule.examples || []).map(function (b) {
      var gross = b.ownerGrossTo == null ? fmtMoney(b.ownerGrossFrom) + '+' : fmtMoney(b.ownerGrossFrom) + ' – ' + fmtMoney(b.ownerGrossTo);
      var fee = b.feeTo == null ? fmtMoney(b.feeFrom) + '+' : fmtMoney(b.feeFrom) + ' – ' + fmtMoney(b.feeTo);
      return '<tr><td>' + esc(gross) + '</td><td>' + esc(fee) + '</td></tr>';
    }).join('');
    var payout = me.payout && me.payout.set
      ? esc(tf('payout_set', { method: me.payout.method === 'wire' ? t('method_wire') : t('method_check'), last4: me.payout.last4 }))
      : esc(t('payout_notset'));
    var dl = DEMO ? '' :
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('downloads')) + '</h2>' +
      '<p class="pp-p"><a class="pp-btn" href="' + downloadHref('plan-summary') + '">' + esc(t('dl_plan')) + '</a> ' +
      '<a class="pp-btn pp-btn-ghost" href="' + downloadHref('earnings-csv') + '">' + esc(t('dl_csv')) + '</a></p></div>';
    var aLine = agreementLine(me);
    return '<h1 class="pp-h1">' + esc(t('earnings_title')) + '</h1><p class="pp-sub">' + esc(t('earnings_sub')) + '</p>' +
      '<div class="pp-stats">' +
      statCard(t('stat_projected'), fmtMoney(e.projected), t('e_projected_n')) +
      statCard(t('stat_payable'), fmtMoney(e.payable), t('e_payable_n')) +
      statCard(t('stat_paid'), fmtMoney(e.paid), t('e_paid_n')) +
      statCard(t('e_earned'), fmtMoney(e.earned)) + '</div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('agreement')) + '</h2>' +
      '<p class="pp-p">' + esc(aLine || t('pending')) + '</p>' +
      '<p class="pp-p pp-muted">' + esc(t('agr_email_note')) + '</p>' + docButtons(me) + '</div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('schedule_title')) + '</h2>' +
      '<p class="pp-p pp-muted">' + esc(t('schedule_adopted')) + ' ' + esc(me.schedule.adoptedOn) + '</p>' +
      '<table class="pp-table"><thead><tr><th>' + esc(t('col_gross')) + '</th><th>' + esc(t('col_fee')) + '</th></tr></thead><tbody>' + bands + '</tbody></table>' +
      '<p class="pp-p">' + esc(t('schedule_fine')) + '</p></div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('payout_title')) + '</h2><p class="pp-p">' + payout + '</p>' +
      '<p class="pp-p"><a class="pp-btn pp-btn-ghost" href="#/settings">' + esc(t('go_settings')) + '</a></p></div>' +
      taxFormCardHtml(me) + dl;
  }
  /* The tax-form card — the same block on Earnings and Settings:
     status (form type + upload date) once a form stands on file,
     the upload/replace control always. The file itself is kept
     on file by IEC; the portal never shows it back. */
  function taxFormCardHtml(me) {
    var form = (me.payout && me.payout.taxForm) || {};
    var status = form.onFile
      ? esc(tf('tax_on', { type: form.type || 'W-9', date: fmtDate(form.uploadedAt) }))
      : esc(t('tax_off'));
    return '<div class="pp-card"><h2 class="pp-h2">' + esc(t('tax_title')) + '</h2><p class="pp-p">' + status + '</p>' +
      '<p class="pp-p"><label class="pp-label" for="pp-tax-type">' + esc(t('tax_type')) + '</label> ' +
      '<select class="pp-input" id="pp-tax-type" style="width:auto;display:inline-block">' +
      '<option value="W-9"' + (form.type === 'W-8BEN' ? '' : ' selected') + '>W-9</option>' +
      '<option value="W-8BEN"' + (form.type === 'W-8BEN' ? ' selected' : '') + '>W-8BEN</option></select></p>' +
      '<p class="pp-p"><input type="file" id="pp-tax-file" accept="application/pdf,image/png,image/jpeg"> <button class="pp-btn" id="pp-tax-upload">' + esc(t('tax_upload')) + '</button></p>' +
      '<p class="pp-error" id="pp-tax-err" hidden></p><p class="pp-ok" id="pp-tax-ok" hidden></p></div>';
  }
  function bindTaxForm() {
    var btn = document.getElementById('pp-tax-upload');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (DEMO) { toast(t('demo_blocked')); return; }
      var input = document.getElementById('pp-tax-file');
      var typeSel = document.getElementById('pp-tax-type');
      var err = document.getElementById('pp-tax-err');
      var ok = document.getElementById('pp-tax-ok');
      err.hidden = true; ok.hidden = true;
      if (!input.files || !input.files[0]) { err.textContent = t('tax_fail'); err.hidden = false; return; }
      var file = input.files[0];
      if (file.size > 10 * 1024 * 1024) { err.textContent = t('tax_fail'); err.hidden = false; return; }
      var reader = new FileReader();
      reader.onload = function () {
        var b64 = String(reader.result).split(',')[1] || '';
        btn.disabled = true; btn.textContent = t('tax_uploading');
        api({ action: 'upload-w9', fileName: file.name, formType: typeSel ? typeSel.value : 'W-9', dataBase64: b64 }).then(function (res) {
          btn.disabled = false; btn.textContent = t('tax_upload');
          if (res.status === 200 && res.body.ok) { ok.textContent = t('tax_ok'); ok.hidden = false; refresh(); }
          else { err.textContent = t('tax_fail'); err.hidden = false; }
        }).catch(function () { btn.disabled = false; btn.textContent = t('tax_upload'); err.textContent = t('tax_fail'); err.hidden = false; });
      };
      reader.readAsDataURL(file);
    });
  }
  function viewPartners(me) {
    var rows = (me.invitedPartners || []).map(function (p) {
      return '<tr><td data-label="' + esc(t('col_partner')) + '">' + esc(p.name) + '</td><td data-label="' + esc(t('col_company')) + '">' + esc(p.company || '') + '</td><td data-label="' + esc(t('status')) + '">' + esc(p.status) + '</td><td data-label="' + esc(t('col_joined')) + '">' + esc(fmtDate(p.createdAt)) + '</td></tr>';
    }).join('');
    var table = rows
      ? '<div class="pp-card pp-card-table"><table class="pp-table pp-table-stack"><thead><tr><th>' + esc(t('col_partner')) + '</th><th>' + esc(t('col_company')) + '</th><th>' + esc(t('status')) + '</th><th>' + esc(t('col_joined')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      : '<div class="pp-card"><p class="pp-p">' + esc(t('no_invited')) + '</p></div>';
    return '<h1 class="pp-h1">' + esc(t('partners_title')) + '</h1><p class="pp-sub">' + esc(t('partners_sub')) + '</p>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('your_invite_link')) + '</h2>' +
      '<p class="pp-p">' + esc(t('invite_expl')) + '</p>' +
      '<div class="pp-linkbox"><code>' + esc(me.inviteLink || '') + '</code>' +
      '<button class="pp-btn" id="pp-copy-invite">' + esc(t('copy_link')) + '</button></div>' +
      '<label class="pp-label">' + esc(t('invite_message')) + '</label>' +
      '<div class="pp-template">' + esc(me.inviteMessage ? (me.inviteMessage.subject + '\n\n' + me.inviteMessage.body) : '') + '</div>' +
      '<button class="pp-btn pp-btn-ghost" id="pp-copy-message">' + esc(t('copy_message')) + '</button></div>' + table;
  }
  function resSlot(titleKey, descKey) {
    return '<div class="pp-res pp-res-slot"><h3>' + esc(t(titleKey)) + '</h3><p>' + esc(t(descKey)) + '</p><p class="pp-slot-note">' + esc(t('slot_in_production')) + '</p></div>';
  }
  function viewResources(me) {
    return '<h1 class="pp-h1">' + esc(t('resources_title')) + '</h1><p class="pp-sub">' + esc(t('resources_sub')) + '</p>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('res_getting_started')) + '</h2><div class="pp-res-grid">' +
      '<div class="pp-res"><h3>' + esc(t('edu_film_t')) + '</h3><p>' + esc(t('edu_film_d')) + '</p>' +
      '<video class="pp-video" controls preload="none" poster="/media/iec-partner-program-video-poster.jpg" src="/media/iec-partner-program-video.mp4"></video></div>' +
      resSlot('res_how_t', 'res_how_d') +
      '<div class="pp-res"><h3>' + esc(t('res_firstweek_t')) + '</h3><p>' + esc(t('res_firstweek_d')) + '</p></div>' +
      '</div></div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('res_webinars')) + '</h2><div class="pp-res-grid">' +
      resSlot('edu_webinar_t', 'edu_webinar_d') + resSlot('res_owner_webinar_t', 'res_owner_webinar_d') +
      '</div></div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('res_guides')) + '</h2><div class="pp-res-grid">' +
      resSlot('edu_guides_t', 'edu_guides_d') +
      '</div></div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('res_brand')) + '</h2><div class="pp-res-grid">' +
      '<div class="pp-res"><h3>' + esc(t('res_logo_t')) + '</h3><p>' + esc(t('res_logo_d')) + '</p>' +
      '<a class="pp-btn pp-btn-ghost" href="/assets/iec-logo.png" download>' + esc(t('dl_logo')) + '</a></div>' +
      '</div></div>';
  }
  function viewSettings(me) {
    var c = me.contractor;
    return '<h1 class="pp-h1">' + esc(t('settings_title')) + '</h1><p class="pp-sub">' + esc(t('settings_sub')) + '</p>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('s_profile')) + '</h2>' +
      '<div class="pp-facts"><div class="pp-fact"><div class="pp-fact-k">' + esc(t('su_name')) + '</div><div class="pp-fact-v">' + esc(c.name) + '</div></div>' +
      '<div class="pp-fact"><div class="pp-fact-k">Email</div><div class="pp-fact-v">' + esc(c.email) + '</div></div>' +
      '<div class="pp-fact"><div class="pp-fact-k">' + esc(t('agreement')) + '</div><div class="pp-fact-v">' + esc(agreementLine(me) || t('pending')) + '</div></div></div>' +
      '<p class="pp-p pp-muted">' + esc(t('s_identity')) + '</p>' + docButtons(me) +
      '<div class="pp-form-grid">' +
      '<div><label class="pp-label">' + esc(t('s_company')) + '</label><input class="pp-input" id="pp-s-company" value="' + esc(c.company || '') + '"></div>' +
      '<div><label class="pp-label">' + esc(t('s_phone')) + '</label><input class="pp-input" id="pp-s-phone" value="' + esc(c.phone || '') + '"></div>' +
      '<div><label class="pp-label">' + esc(t('s_street')) + '</label><input class="pp-input" id="pp-s-street" value="' + esc(c.addressStreet || '') + '"></div>' +
      '<div><label class="pp-label">' + esc(t('s_city')) + '</label><input class="pp-input" id="pp-s-city" value="' + esc(c.addressCity || '') + '"></div>' +
      '<div><label class="pp-label">' + esc(t('s_state')) + '</label><input class="pp-input" id="pp-s-state" value="' + esc(c.addressState || '') + '"></div>' +
      '<div><label class="pp-label">' + esc(t('s_zip')) + '</label><input class="pp-input" id="pp-s-zip" value="' + esc(c.addressZip || '') + '"></div>' +
      '<div><label class="pp-label">' + esc(t('s_website')) + '</label><input class="pp-input" id="pp-s-website" value="' + esc(c.website || '') + '"></div>' +
      '</div><p class="pp-ok" id="pp-profile-ok" hidden>' + esc(t('s_saved')) + '</p>' +
      '<button class="pp-btn" id="pp-profile-save">' + esc(t('s_save')) + '</button></div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('s_iec_email')) + '</h2>' +
      '<div class="pp-linkbox"><code>' + esc(me.iecEmail || '') + '</code><span class="pp-pill">' + esc(t('assigned_by')) + '</span></div>' +
      '<p class="pp-p">' + esc(t('s_iec_email_expl')) + '</p></div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('s_payout')) + '</h2>' +
      '<div class="pp-form-grid">' +
      '<div><label class="pp-label">' + esc(t('s_method')) + '</label><select class="pp-input" id="pp-s-method">' +
      '<option value="">—</option><option value="wire"' + (c.payoutMethod === 'wire' ? ' selected' : '') + '>' + esc(t('method_wire')) + '</option>' +
      '<option value="check"' + (c.payoutMethod === 'check' ? ' selected' : '') + '>' + esc(t('method_check')) + '</option></select></div>' +
      '<div><label class="pp-label">' + esc(t('s_last4')) + '</label><input class="pp-input" id="pp-s-last4" maxlength="4" inputmode="numeric" value="' + esc(c.payoutLast4 || '') + '"></div>' +
      '</div><p class="pp-p pp-muted">' + esc(t('s_last4_hint')) + '</p>' +
      '<p class="pp-ok" id="pp-payout-ok" hidden>' + esc(t('s_payout_saved')) + '</p>' +
      '<button class="pp-btn" id="pp-payout-save">' + esc(t('s_save_payout')) + '</button></div>' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('passkey_setup_t')) + '</h2>' +
      '<p class="pp-p">' + esc(t('passkey_setup_p')) + '</p>' +
      '<p class="pp-ok" id="pp-passkey-ok" hidden>' + esc(t('passkey_setup_ok')) + '</p>' +
      '<p class="pp-error" id="pp-passkey-setup-error" hidden></p>' +
      '<button class="pp-btn pp-btn-ghost" type="button" id="pp-passkey-setup">' + esc(t('passkey_setup_btn')) + '</button></div>' +
      taxFormCardHtml(me);
  }
  function bindSettingsForms() {
    var ps = document.getElementById('pp-profile-save');
    if (ps) ps.addEventListener('click', function () {
      if (DEMO) { toast(t('demo_blocked')); return; }
      api({ action: 'update-profile', company: document.getElementById('pp-s-company').value,
        phone: document.getElementById('pp-s-phone').value, addressStreet: document.getElementById('pp-s-street').value,
        addressCity: document.getElementById('pp-s-city').value, addressState: document.getElementById('pp-s-state').value,
        addressZip: document.getElementById('pp-s-zip').value, website: document.getElementById('pp-s-website').value
      }).then(function (res) {
        if (res.status === 200) { document.getElementById('pp-profile-ok').hidden = false; refresh(); }
        else toast(t('err_generic'));
      });
    });
    var pk = document.getElementById('pp-passkey-setup');
    if (pk) pk.addEventListener('click', function () {
      if (DEMO) { toast(t('demo_blocked')); return; }
      var ok = document.getElementById('pp-passkey-ok');
      var err = document.getElementById('pp-passkey-setup-error');
      ok.hidden = true; err.hidden = true;
      if (!window.iecPasskey || !iecPasskey.supported()) { err.textContent = t('passkey_unsupported'); err.hidden = false; return; }
      pk.disabled = true;
      api({ action: 'passkey-register-options' }).then(function (res) {
        if (res.status !== 200 || !res.body || !res.body.ok) throw new Error('options');
        return iecPasskey.create(res.body.options).then(function (cred) {
          var payload = { action: 'passkey-register-verify', token: res.body.token };
          for (var k in cred) payload[k] = cred[k];
          return api(payload);
        });
      }).then(function (res) {
        pk.disabled = false;
        if (res.status === 200 && res.body && res.body.ok) ok.hidden = false;
        else { err.textContent = t('passkey_failed'); err.hidden = false; }
      }).catch(function () {
        pk.disabled = false;
        err.textContent = t('passkey_failed'); err.hidden = false;
      });
    });
    var py = document.getElementById('pp-payout-save');
    if (py) py.addEventListener('click', function () {
      if (DEMO) { toast(t('demo_blocked')); return; }
      api({ action: 'update-payout', method: document.getElementById('pp-s-method').value,
        last4: document.getElementById('pp-s-last4').value }).then(function (res) {
        if (res.status === 200) { document.getElementById('pp-payout-ok').hidden = false; refresh(); }
        else toast(t('err_fields'));
      });
    });
  }

  /* ------------------------- front door ------------------------- */
  function renderFront() {
    root.innerHTML = '<div class="pp-front">' +
      '<div class="pp-front-hero"><img class="pp-front-logo" src="/assets/iec-logo.png" alt="IEC, Inc."><div class="pp-front-k">' + esc(t('front_hero_k')) + '</div>' +
      '<h1 class="pp-front-h">' + esc(t('front_hero_t')) + '</h1><p class="pp-front-p">' + esc(t('front_hero_p')) + '</p></div>' +
      '<div class="pp-front-grid">' +
      '<div class="pp-card"><h2 class="pp-h2">' + esc(t('front_enter_t')) + '</h2>' +
      '<p class="pp-p">' + esc(t('front_enter_p')) + '</p>' + signinFormHtml() + '<p class="pp-p">' + esc(t('front_enter_p2')) + '</p></div>' +
      '<div class="pp-card" id="pp-request-card"><h2 class="pp-h2">' + esc(t('front_req_t')) + '</h2>' +
      '<p class="pp-p">' + esc(t('front_req_p')) + '</p>' + signupFormHtml('') + '</div>' +
      '</div></div>' +
      '<div class="pp-front-foot"><strong>IEC, Inc.</strong> · ' + esc(t('product')) + ' · <a href="https://iecincglobal.com">iecincglobal.com</a></div>';
    bindSignin();
    bindSignup('');
    /* The application anchor: entrance points that send an
       applicant here (…/#request) land on the request form
       itself, not the top of the door. */
    if (String(location.hash || '').indexOf('request') >= 0) {
      var reqCard = document.getElementById('pp-request-card');
      if (reqCard) setTimeout(function () {
        reqCard.scrollIntoView();
        var first = document.getElementById('pp-su-name');
        if (first) first.focus({ preventScroll: true });
      }, 0);
    }
  }
  /* The unauthenticated door for THIS page: the root door shows
     both cards; the dedicated sign-in page shows the sign-in
     card alone (registered partners only — an applicant is
     pointed back to the root door's application, never given
     the form here). */
  function renderDoor() {
    if (SIGNIN_PAGE) renderSigninOnly();
    else renderFront();
  }
  function renderSigninOnly() {
    root.innerHTML = '<div class="pp-front">' +
      '<div class="pp-front-hero"><img class="pp-front-logo" src="/assets/iec-logo.png" alt="IEC, Inc."><div class="pp-front-k">' + esc(t('front_hero_k')) + '</div>' +
      '<h1 class="pp-front-h">' + esc(t('front_hero_t')) + '</h1><p class="pp-front-p">' + esc(t('front_hero_p')) + '</p></div>' +
      '<div class="pp-card" style="max-width:760px;margin:0 auto"><h2 class="pp-h2">' + esc(t('front_enter_t')) + '</h2>' +
      '<p class="pp-p">' + esc(t('front_enter_p')) + '</p>' + signinFormHtml() + '<p class="pp-p">' + esc(t('front_enter_p2')) + '</p>' +
      '<p class="pp-p">' + esc(t('pointer_new')) + ' <a href="' + (LANG === 'es' ? '/es#request' : '/#request') + '">' + esc(t('pointer_link')) + '</a></p></div>' +
      '</div>' +
      '<div class="pp-front-foot"><strong>IEC, Inc.</strong> · ' + esc(t('product')) + ' · <a href="https://iecincglobal.com">iecincglobal.com</a></div>';
    bindSignin();
  }
  /* A password field with the standing eye toggle (the sign-in
     standard, Nov 23, 2026): every password field in the portal
     carries a show/hide eye. */
  var EYE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  function pwFieldHtml(id, label, autocomplete) {
    return '<div><label class="pp-label" for="' + id + '">' + esc(label) + '</label>' +
      '<span class="pp-pw-wrap"><input class="pp-input" id="' + id + '" type="password" autocomplete="' + autocomplete + '">' +
      '<button type="button" class="pp-pw-eye" data-pw-eye="' + id + '" aria-label="' + esc(t('show_pw')) + '" aria-pressed="false">' + EYE_SVG + '</button></span></div>';
  }
  function bindPwToggles() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-pw-eye]'), function (b) {
      b.addEventListener('click', function () {
        var input = document.getElementById(b.getAttribute('data-pw-eye'));
        if (!input) return;
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        b.setAttribute('aria-pressed', show ? 'true' : 'false');
        b.setAttribute('aria-label', show ? t('hide_pw') : t('show_pw'));
        input.focus();
      });
    });
  }
  function signinFormHtml() {
    /* Recurrent sign-in — the primary form (Nov 23, 2026):
       username + password, the credentials the partner created
       at registration. (This comment must stay ABOVE the return:
       a line terminator inside a comment placed after `return`
       triggers automatic semicolon insertion and the function
       silently returns undefined — the Nov 23, 2026 door bug.) */
    return '<form id="pp-login-form"><div><label class="pp-label" for="pp-login-username">' + esc(t('li_user')) + '</label>' +
      '<input class="pp-input" id="pp-login-username" autocomplete="username" spellcheck="false"></div>' +
      pwFieldHtml('pp-login-password', t('li_pass'), 'current-password') +
      '<p class="pp-error" id="pp-login-error" hidden></p>' +
      '<button class="pp-btn" type="submit" id="pp-login-submit">' + esc(t('signin_btn')) + '</button></form>' +
      '<p class="pp-error" id="pp-passkey-error" hidden></p>' +
      '<button class="pp-btn pp-btn-ghost" type="button" id="pp-passkey-login">' + esc(t('passkey_btn')) + '</button>' +
      '<p class="pp-p pp-muted">' + esc(t('passkey_hint')) + '</p>' +
      /* Forgot password: an emailed reset link (single-use, one
         hour). The answer on screen is generic whether or not
         the email matched — the card never confirms that an
         account exists. */
      '<div class="pp-forgot"><p class="pp-p"><button class="pp-textlink" type="button" id="pp-forgot-toggle">' + esc(t('forgot_link')) + '</button></p>' +
      '<form id="pp-forgot-form" hidden><p class="pp-p">' + esc(t('forgot_p')) + '</p>' +
      '<div><label class="pp-label" for="pp-forgot-email">' + esc(t('forgot_label')) + '</label>' +
      '<input class="pp-input" id="pp-forgot-email" type="email" autocomplete="email" spellcheck="false"></div>' +
      '<p class="pp-error" id="pp-forgot-error" hidden></p>' +
      '<button class="pp-btn pp-btn-ghost" type="submit" id="pp-forgot-submit">' + esc(t('forgot_btn')) + '</button></form>' +
      '<p class="pp-ok" id="pp-forgot-ok" hidden></p></div>' +
      /* Forgot sign-in link: a partner who never set credentials
         (office-provisioned, signatures recorded) has no password
         to reset — his door is a fresh activation link, emailed
         by the `recover` action. The answer on screen is generic
         whether or not the email matched. */
      '<div class="pp-recover"><p class="pp-p"><button class="pp-textlink" type="button" id="pp-recover-toggle">' + esc(t('recover_link')) + '</button></p>' +
      '<form id="pp-recover-form" hidden><p class="pp-p">' + esc(t('recover_p')) + '</p>' +
      '<div><label class="pp-label" for="pp-recover-email">' + esc(t('recover_label')) + '</label>' +
      '<input class="pp-input" id="pp-recover-email" type="email" autocomplete="email" spellcheck="false"></div>' +
      '<p class="pp-error" id="pp-recover-error" hidden></p>' +
      '<button class="pp-btn pp-btn-ghost" type="submit" id="pp-recover-submit">' + esc(t('recover_btn')) + '</button></form>' +
      '<p class="pp-ok" id="pp-recover-ok" hidden></p></div>' +
      /* First time only — clearly separated: the activation code
         is a first-time signup mechanism, never a recurrent
         login. */
      '<div class="pp-firsttime"><h3 class="pp-h3">' + esc(t('ft_t')) + '</h3><p class="pp-p">' + esc(t('ft_p')) + '</p>' +
      '<form id="pp-signin-form"><div><label class="pp-label" for="pp-signin-credential">' + esc(t('signin_label')) + '</label>' +
      '<input class="pp-input" id="pp-signin-credential" autocomplete="off" spellcheck="false"></div>' +
      '<p class="pp-error" id="pp-signin-error" hidden></p><p class="pp-ok" id="pp-signin-ok" hidden></p>' +
      '<button class="pp-btn pp-btn-ghost" type="submit" id="pp-signin-submit">' + esc(t('ft_btn')) + '</button></form></div>';
  }
  function bindSignin() {
    /* --- recurrent login: username + password --- */
    var loginForm = document.getElementById('pp-login-form');
    if (loginForm) loginForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (DEMO) { toast(t('demo_blocked')); return; }
      var err = document.getElementById('pp-login-error');
      var btn = document.getElementById('pp-login-submit');
      err.hidden = true;
      btn.disabled = true; btn.textContent = t('signin_working');
      api({ action: 'login', username: document.getElementById('pp-login-username').value,
        password: document.getElementById('pp-login-password').value }).then(function (res) {
        btn.disabled = false; btn.textContent = t('signin_btn');
        if (res.status === 200 && res.body && res.body.ok && res.body.next === 'dashboard') {
          /* The session cookie is set — boot again and the
             dashboard opens. */
          boot();
        } else {
          err.textContent = (res.body && res.body.message) || t('li_failed');
          err.hidden = false;
        }
      }).catch(function () {
        btn.disabled = false; btn.textContent = t('signin_btn');
        err.textContent = t('li_failed'); err.hidden = false;
      });
    });
    /* --- first-time: the activation code/link --- */
    var form = document.getElementById('pp-signin-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (DEMO) { toast(t('demo_blocked')); return; }
      var err = document.getElementById('pp-signin-error');
      var ok = document.getElementById('pp-signin-ok');
      var btn = document.getElementById('pp-signin-submit');
      err.hidden = true; ok.hidden = true;
      btn.disabled = true; btn.textContent = t('signin_working');
      api({ action: 'signin', credential: document.getElementById('pp-signin-credential').value }).then(function (res) {
        btn.disabled = false; btn.textContent = t('ft_btn');
        if (res.status === 200 && res.body && res.body.ok && res.body.next === 'dashboard') {
          /* The session cookie is set — boot again; a partner
             with no credentials yet lands on the set-credentials
             step (the render gate), then the dashboard. */
          boot();
        } else if (res.status === 200 && res.body && res.body.ok && res.body.next === 'agreement' && res.body.token) {
          ok.textContent = t('signin_first'); ok.hidden = false;
          renderOnboarding(res.body.token);
        } else {
          err.textContent = (res.body && res.body.message) || t('signin_failed');
          err.hidden = false;
        }
      }).catch(function () {
        btn.disabled = false; btn.textContent = t('ft_btn');
        err.textContent = t('signin_failed'); err.hidden = false;
      });
    });
    /* --- forgot password: email a reset link --- */
    var fToggle = document.getElementById('pp-forgot-toggle');
    var fForm = document.getElementById('pp-forgot-form');
    if (fToggle && fForm) fToggle.addEventListener('click', function () {
      fForm.hidden = !fForm.hidden;
      if (!fForm.hidden) { var em = document.getElementById('pp-forgot-email'); if (em) em.focus(); }
    });
    if (fForm) fForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (DEMO) { toast(t('demo_blocked')); return; }
      var ok = document.getElementById('pp-forgot-ok');
      var err = document.getElementById('pp-forgot-error');
      var btn = document.getElementById('pp-forgot-submit');
      ok.hidden = true; err.hidden = true;
      btn.disabled = true; btn.textContent = t('forgot_working');
      api({ action: 'forgot-password', email: document.getElementById('pp-forgot-email').value }).then(function (res) {
        btn.disabled = false; btn.textContent = t('forgot_btn');
        if (res.status === 200 && res.body && res.body.ok) {
          ok.textContent = t('forgot_sent'); ok.hidden = false;
          fForm.reset();
        } else {
          err.textContent = t('err_generic'); err.hidden = false;
        }
      }).catch(function () {
        btn.disabled = false; btn.textContent = t('forgot_btn');
        err.textContent = t('err_generic'); err.hidden = false;
      });
    });
    /* --- forgot sign-in link: email a fresh activation link --- */
    var rToggle = document.getElementById('pp-recover-toggle');
    var rForm = document.getElementById('pp-recover-form');
    if (rToggle && rForm) rToggle.addEventListener('click', function () {
      rForm.hidden = !rForm.hidden;
      if (!rForm.hidden) { var em = document.getElementById('pp-recover-email'); if (em) em.focus(); }
    });
    if (rForm) rForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (DEMO) { toast(t('demo_blocked')); return; }
      var ok = document.getElementById('pp-recover-ok');
      var err = document.getElementById('pp-recover-error');
      var btn = document.getElementById('pp-recover-submit');
      ok.hidden = true; err.hidden = true;
      btn.disabled = true; btn.textContent = t('recover_working');
      api({ action: 'recover', email: document.getElementById('pp-recover-email').value }).then(function (res) {
        btn.disabled = false; btn.textContent = t('recover_btn');
        if (res.status === 200 && res.body && res.body.ok) {
          ok.textContent = t('recover_sent'); ok.hidden = false;
          rForm.reset();
        } else {
          err.textContent = t('err_generic'); err.hidden = false;
        }
      }).catch(function () {
        btn.disabled = false; btn.textContent = t('recover_btn');
        err.textContent = t('err_generic'); err.hidden = false;
      });
    });
    var pkBtn = document.getElementById('pp-passkey-login');
    if (pkBtn) pkBtn.addEventListener('click', function () {
      if (DEMO) { toast(t('demo_blocked')); return; }
      var err = document.getElementById('pp-passkey-error');
      err.hidden = true;
      if (!window.iecPasskey || !iecPasskey.supported()) { err.textContent = t('passkey_unsupported'); err.hidden = false; return; }
      pkBtn.disabled = true;
      api({ action: 'passkey-login-options' }).then(function (res) {
        if (res.status !== 200 || !res.body || !res.body.ok) throw new Error('options');
        return iecPasskey.get(res.body.options).then(function (assertion) {
          var payload = { action: 'passkey-login-verify', token: res.body.token };
          for (var k in assertion) payload[k] = assertion[k];
          return api(payload);
        });
      }).then(function (res) {
        pkBtn.disabled = false;
        if (res.status === 200 && res.body && res.body.ok) boot();
        else { err.textContent = (res.body && res.body.message) || t('passkey_failed'); err.hidden = false; }
      }).catch(function () {
        pkBtn.disabled = false;
        err.textContent = t('passkey_failed'); err.hidden = false;
      });
    });
    bindPwToggles();
  }
  function signupFormHtml(inviteCode) {
    var typeOpts = ['Data network introductions', 'Clinical services', 'Consulting', 'Business services', 'Other']
      .map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('');
    return '<form id="pp-signup-form"><div class="pp-form-grid">' +
      '<div><label class="pp-label">' + esc(t('su_name')) + '</label><input class="pp-input" id="pp-su-name" required></div>' +
      '<div><label class="pp-label">' + esc(t('su_company')) + '</label><input class="pp-input" id="pp-su-company" required></div>' +
      '<div><label class="pp-label">' + esc(t('su_email')) + '</label><input class="pp-input" id="pp-su-email" type="email" required></div>' +
      '<div><label class="pp-label">' + esc(t('su_phone')) + '</label><input class="pp-input" id="pp-su-phone" required></div>' +
      '<div><label class="pp-label">' + esc(t('su_type')) + '</label><select class="pp-input" id="pp-su-type">' + typeOpts + '</select></div>' +
      '<div><label class="pp-label">' + esc(t('su_street')) + '</label><input class="pp-input" id="pp-su-street"></div>' +
      '<div><label class="pp-label">' + esc(t('su_city')) + '</label><input class="pp-input" id="pp-su-city"></div>' +
      '<div><label class="pp-label">' + esc(t('su_state')) + '</label><input class="pp-input" id="pp-su-state"></div>' +
      '<div><label class="pp-label">' + esc(t('su_zip')) + '</label><input class="pp-input" id="pp-su-zip"></div>' +
      '<div><label class="pp-label">' + esc(t('su_website')) + '</label><input class="pp-input" id="pp-su-website"></div>' +
      '<div><label class="pp-label">' + esc(t('su_heard')) + '</label><input class="pp-input" id="pp-su-heard"></div>' +
      '</div><div><label class="pp-label">' + esc(t('su_notes')) + '</label><textarea class="pp-input" id="pp-su-notes" rows="3"></textarea></div>' +
      '<input type="text" id="pp-su-hp" autocomplete="off" style="display:none" tabindex="-1">' +
      '<p class="pp-error" id="pp-su-error" hidden></p><p class="pp-ok" id="pp-su-ok" hidden></p>' +
      '<button class="pp-btn" type="submit" id="pp-su-submit">' + esc(t('su_send')) + '</button></form>';
  }
  function bindSignup(inviteCode) {
    var form = document.getElementById('pp-signup-form');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (DEMO) { toast(t('demo_blocked')); return; }
      var err = document.getElementById('pp-su-error');
      var ok = document.getElementById('pp-su-ok');
      var btn = document.getElementById('pp-su-submit');
      err.hidden = true; ok.hidden = true;
      btn.disabled = true; btn.textContent = t('su_sending');
      api({ action: 'signup', name: document.getElementById('pp-su-name').value,
        company: document.getElementById('pp-su-company').value, email: document.getElementById('pp-su-email').value,
        phone: document.getElementById('pp-su-phone').value, contractorType: document.getElementById('pp-su-type').value,
        street: document.getElementById('pp-su-street').value, city: document.getElementById('pp-su-city').value,
        state: document.getElementById('pp-su-state').value, zip: document.getElementById('pp-su-zip').value,
        website: document.getElementById('pp-su-website').value, heardAbout: document.getElementById('pp-su-heard').value,
        notes: document.getElementById('pp-su-notes').value, company_site_hp: document.getElementById('pp-su-hp').value,
        inviteCode: inviteCode || undefined }).then(function (res) {
        btn.disabled = false; btn.textContent = t('su_send');
        if (res.status === 200 && res.body.ok) { ok.textContent = t('su_ok'); ok.hidden = false; form.reset(); }
        else {
          err.textContent = res.body && res.body.error === 'already_registered' ? t('su_dup') : t('err_fields');
          err.hidden = false;
        }
      }).catch(function () { btn.disabled = false; btn.textContent = t('su_send'); err.textContent = t('err_generic'); err.hidden = false; });
    });
  }
  function renderJoin() {
    var code = location.pathname.split('/join/')[1] || '';
    root.innerHTML = '<div class="pp-front"><div class="pp-front-hero"><img class="pp-front-logo" src="/assets/iec-logo.png" alt="IEC, Inc."><div class="pp-front-k">' + esc(t('front_hero_k')) + '</div>' +
      '<h1 class="pp-front-h">' + esc(t('join_title')) + '</h1><p class="pp-front-p" id="pp-join-inviter">' + esc(t('loading')) + '</p></div>' +
      '<div class="pp-card" style="max-width:760px;margin:0 auto"><h2 class="pp-h2">' + esc(t('front_req_t')) + '</h2>' +
      '<p class="pp-p">' + esc(t('front_req_p')) + '</p>' + signupFormHtml(code) + '</div></div>' +
      '<div class="pp-front-foot"><strong>IEC, Inc.</strong> · ' + esc(t('product')) + ' · <a href="https://iecincglobal.com">iecincglobal.com</a></div>';
    bindSignup(code);
    if (!DEMO) {
      api({ action: 'resolve-invite', code: code }, 'GET').then(function (res) {
        var el = document.getElementById('pp-join-inviter');
        if (res.status === 200 && res.body.ok && res.body.partner) {
          el.textContent = tf('invited_by_line', { name: res.body.partner.name, company: res.body.partner.company || '' });
        } else el.textContent = t('front_hero_p');
      }).catch(function () { document.getElementById('pp-join-inviter').textContent = t('front_hero_p'); });
    } else {
      document.getElementById('pp-join-inviter').textContent = t('front_hero_p');
    }
  }

  /* ------------------------- onboarding chain -------------------------
     DrMorgan's specified sequence (Nov 23, 2026): activation code
     -> register as individual or company -> the application ->
     create username + password -> agreement -> NDA -> dashboard.
     The chain state rides the agreement-step read: registration
     type + credentials state + the stored profile, so a partner
     who returns mid-chain resumes at the first unfinished step. */
  function chainShell(title, p, inner, wide) {
    root.innerHTML = '<div class="pp-front"><div class="pp-front-hero"><img class="pp-front-logo" src="/assets/iec-logo.png" alt="IEC, Inc."><div class="pp-front-k">' + esc(t('front_hero_k')) + '</div>' +
      '<h1 class="pp-front-h">' + esc(title) + '</h1><p class="pp-front-p">' + esc(p) + '</p></div>' +
      '<div class="pp-card" style="max-width:' + (wide || 760) + 'px;margin:0 auto">' + inner + '</div></div>' +
      '<div class="pp-front-foot"><strong>IEC, Inc.</strong> · ' + esc(t('product')) + ' · <a href="https://iecincglobal.com">iecincglobal.com</a></div>';
  }
  function renderOnboarding(token) {
    chainShell(t('reg_t'), t('loading'), '<p class="pp-p pp-muted">' + esc(t('loading')) + '</p>');
    api({ action: 'agreement', token: token }, 'GET').then(function (res) {
      if (res.status !== 200 || !res.body.ok) { renderDoor(); return; }
      var d = res.body;
      if (!d.registrationType) renderRegType(token, d);
      else if (!d.credentialsSet) renderCredentialsStep(token, d);
      else renderAgreement(token);
    }).catch(function () { renderDoor(); });
  }
  function renderRegType(token, d) {
    chainShell(t('reg_t'), t('reg_type_p'),
      '<h2 class="pp-h2">' + esc(t('reg_type_t')) + '</h2>' +
      '<div class="pp-type-grid">' +
      '<button type="button" class="pp-type-card" id="pp-reg-individual"><span class="pp-type-name">' + esc(t('reg_individual')) + '</span><span class="pp-type-desc">' + esc(t('reg_individual_d')) + '</span></button>' +
      '<button type="button" class="pp-type-card" id="pp-reg-company"><span class="pp-type-name">' + esc(t('reg_company')) + '</span><span class="pp-type-desc">' + esc(t('reg_company_d')) + '</span></button>' +
      '</div>');
    document.getElementById('pp-reg-individual').addEventListener('click', function () { renderRegApplication(token, d, 'individual'); });
    document.getElementById('pp-reg-company').addEventListener('click', function () { renderRegApplication(token, d, 'company'); });
  }
  function regField(id, label, value, opts) {
    opts = opts || {};
    return '<div><label class="pp-label" for="' + id + '">' + esc(label) + '</label>' +
      '<input class="pp-input" id="' + id + '" value="' + esc(value || '') + '"' +
      (opts.type ? ' type="' + opts.type + '"' : '') + (opts.required ? ' required' : '') +
      (opts.autocomplete ? ' autocomplete="' + opts.autocomplete + '"' : '') + ' spellcheck="false"></div>';
  }
  function renderRegApplication(token, d, type) {
    var c = d.contractor || {};
    var p = d.profile || {};
    var isCompany = type === 'company';
    var fields = '';
    if (isCompany) fields += regField('pp-reg-company', t('f_company_legal'), c.company, { required: true });
    fields += regField('pp-reg-name', isCompany ? t('f_contact') : t('f_legal_name'), c.name, { required: true, autocomplete: 'name' });
    fields += '<div><label class="pp-label">' + esc(t('su_email')) + '</label><p class="pp-p" style="margin:4px 0 0"><strong>' + esc(c.email || '') + '</strong></p></div>';
    fields += regField('pp-reg-phone', t('su_phone'), p.phone, { required: true, type: 'tel', autocomplete: 'tel' });
    fields += regField('pp-reg-street', t('su_street'), p.addressStreet, { required: true, autocomplete: 'street-address' });
    fields += regField('pp-reg-city', t('su_city'), p.addressCity, { required: true, autocomplete: 'address-level2' });
    fields += regField('pp-reg-state', t('su_state'), p.addressState, { required: true, autocomplete: 'address-level1' });
    fields += regField('pp-reg-zip', t('su_zip'), p.addressZip, { required: true, autocomplete: 'postal-code' });
    if (isCompany) fields += regField('pp-reg-website', t('su_website'), p.website, {});
    chainShell(t('reg_t'), t('reg_app_p'),
      '<h2 class="pp-h2">' + esc(t('reg_app_t')) + '</h2>' +
      '<form id="pp-reg-form"><div class="pp-form-grid">' + fields + '</div>' +
      '<p class="pp-error" id="pp-reg-error" hidden></p>' +
      '<button class="pp-btn" type="submit" id="pp-reg-submit">' + esc(t('reg_continue')) + '</button></form>');
    document.getElementById('pp-reg-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = document.getElementById('pp-reg-error');
      var btn = document.getElementById('pp-reg-submit');
      err.hidden = true; btn.disabled = true;
      var val = function (id) { var n = document.getElementById(id); return n ? n.value : ''; };
      api({ action: 'registration', token: token, registrationType: type,
        name: val('pp-reg-name'), company: isCompany ? val('pp-reg-company') : '',
        phone: val('pp-reg-phone'), addressStreet: val('pp-reg-street'), addressCity: val('pp-reg-city'),
        addressState: val('pp-reg-state'), addressZip: val('pp-reg-zip'),
        website: isCompany ? val('pp-reg-website') : '' }).then(function (res) {
        btn.disabled = false;
        if (res.status === 200 && res.body && res.body.ok) {
          d.registrationType = type;
          renderCredentialsStep(token, d);
        } else {
          err.textContent = (res.body && res.body.message) || t('reg_fail');
          err.hidden = false;
        }
      }).catch(function () { btn.disabled = false; err.textContent = t('reg_fail'); err.hidden = false; });
    });
  }
  function credentialsFormHtml(btnLabel) {
    return '<form id="pp-cred-form"><div><label class="pp-label" for="pp-cred-username">' + esc(t('cred_user')) + '</label>' +
      '<input class="pp-input" id="pp-cred-username" autocomplete="username" spellcheck="false">' +
      '<p class="pp-p pp-muted" style="margin:4px 0 0;font-size:13px">' + esc(t('cred_user_hint')) + '</p></div>' +
      pwFieldHtml('pp-cred-pass', t('cred_pass'), 'new-password') +
      pwFieldHtml('pp-cred-pass2', t('cred_pass2'), 'new-password') +
      '<p class="pp-error" id="pp-cred-error" hidden></p>' +
      '<button class="pp-btn" type="submit" id="pp-cred-submit">' + esc(btnLabel) + '</button></form>';
  }
  function bindCredentialsForm(onSubmit) {
    bindPwToggles();
    var form = document.getElementById('pp-cred-form');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (DEMO) { toast(t('demo_blocked')); return; }
      var err = document.getElementById('pp-cred-error');
      var btn = document.getElementById('pp-cred-submit');
      var username = document.getElementById('pp-cred-username').value;
      var pass = document.getElementById('pp-cred-pass').value;
      var pass2 = document.getElementById('pp-cred-pass2').value;
      err.hidden = true;
      if (pass.length < 12) { err.textContent = t('cred_weak'); err.hidden = false; return; }
      if (pass !== pass2) { err.textContent = t('cred_match'); err.hidden = false; return; }
      btn.disabled = true;
      onSubmit({ username: username, password: pass }, function (msg) {
        btn.disabled = false;
        err.textContent = msg || t('err_fields');
        err.hidden = false;
      });
    });
  }
  function renderCredentialsStep(token, d) {
    chainShell(t('reg_t'), t('cred_p'),
      '<h2 class="pp-h2">' + esc(t('cred_t')) + '</h2>' + credentialsFormHtml(t('cred_btn')));
    bindCredentialsForm(function (creds, fail) {
      api({ action: 'set-credentials', token: token, username: creds.username, password: creds.password }).then(function (res) {
        if (res.status === 200 && res.body && res.body.ok) renderAgreement(token);
        else fail(res.body && res.body.message);
      }).catch(function () { fail(null); });
    });
  }
  /* The migration gate: a signed-in partner with no credentials
     yet creates them here, then the Dashboard opens. */
  function renderSetCredentialsGate() {
    chainShell(t('cred_gate_t'), t('cred_gate_p'),
      '<h2 class="pp-h2">' + esc(t('cred_t')) + '</h2>' + credentialsFormHtml(t('cred_gate_btn')) +
      '<p class="pp-p" style="margin-top:14px"><button class="pp-textlink" type="button" id="pp-gate-signout">' + esc(t('sign_out')) + '</button></p>');
    bindCredentialsForm(function (creds, fail) {
      api({ action: 'set-credentials', username: creds.username, password: creds.password }).then(function (res) {
        if (res.status === 200 && res.body && res.body.ok) refresh();
        else fail(res.body && res.body.message);
      }).catch(function () { fail(null); });
    });
    var so = document.getElementById('pp-gate-signout');
    if (so) so.addEventListener('click', function () {
      api({ action: 'logout' }).then(function () { location.hash = ''; location.reload(); });
    });
  }

  /* ------------------------- password reset page ------------------------- */
  function renderResetPassword() {
    var token = params.get('t') || '';
    chainShell(t('reset_t'), t('reset_p'),
      '<h2 class="pp-h2">' + esc(t('reset_t')) + '</h2>' +
      '<form id="pp-reset-form">' +
      pwFieldHtml('pp-reset-pass', t('reset_new'), 'new-password') +
      pwFieldHtml('pp-reset-pass2', t('cred_pass2'), 'new-password') +
      '<p class="pp-error" id="pp-reset-error" hidden></p><p class="pp-ok" id="pp-reset-ok" hidden></p>' +
      '<button class="pp-btn" type="submit" id="pp-reset-submit">' + esc(t('reset_btn')) + '</button></form>');
    bindPwToggles();
    document.getElementById('pp-reset-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = document.getElementById('pp-reset-error');
      var ok = document.getElementById('pp-reset-ok');
      var btn = document.getElementById('pp-reset-submit');
      var pass = document.getElementById('pp-reset-pass').value;
      var pass2 = document.getElementById('pp-reset-pass2').value;
      err.hidden = true; ok.hidden = true;
      if (pass.length < 12) { err.textContent = t('cred_weak'); err.hidden = false; return; }
      if (pass !== pass2) { err.textContent = t('cred_match'); err.hidden = false; return; }
      btn.disabled = true;
      api({ action: 'reset-password', token: token, password: pass }).then(function (res) {
        btn.disabled = false;
        if (res.status === 200 && res.body && res.body.ok) {
          ok.innerHTML = esc(t('reset_ok')) + ' <a href="' + (LANG === 'es' ? '/es/signin' : '/signin') + '">' + esc(t('reset_go')) + '</a>';
          ok.hidden = false;
          document.getElementById('pp-reset-form').reset();
        } else {
          err.textContent = (res.body && res.body.message) || t('reset_fail');
          err.hidden = false;
        }
      }).catch(function () { btn.disabled = false; err.textContent = t('reset_fail'); err.hidden = false; });
    });
  }

  /* ------------------------- agreement step ------------------------- */
  function renderAgreement(token) {
    root.innerHTML = '<div class="pp-front"><div class="pp-front-hero"><img class="pp-front-logo" src="/assets/iec-logo.png" alt="IEC, Inc."><div class="pp-front-k">' + esc(t('front_hero_k')) + '</div>' +
      '<h1 class="pp-front-h">' + esc(t('agr_title')) + '</h1><p class="pp-front-p">' + esc(t('loading')) + '</p></div></div>';
    api({ action: 'agreement', token: token }, 'GET').then(function (res) {
      if (res.status !== 200 || !res.body.ok) { renderDoor(); return; }
      var d = res.body;
      var bodyHtml = '';
      if (d.agreementStatus === 'signed') {
        bodyHtml = d.acceptance
          ? '<p class="pp-ok">' + esc(tf('agr_status_signed', { version: d.acceptance.version || d.version, when: fmtDateTime(d.acceptance.at) })) + '</p>'
          : '<p class="pp-ok">' + esc(tf('agr_status_office', { when: fmtDate(d.contractor ? d.contractor.agreementSignedAt : null) })) + '</p>';
        if (d.ndaStatus === 'signed') {
          /* Opening the portal runs through the activation step
             itself: it consumes the link, sets this device's
             session, and routes to the standalone app on this
             host (the API's portalUrl names the legacy page and
             is not used here). */
          bodyHtml += '<h2 class="pp-h2">' + esc(t('agr_done_t')) + '</h2><p class="pp-p">' + esc(t('agr_done_p')) + '</p>' +
            '<p><a class="pp-btn" href="/api/contractors?action=activate&amp;token=' + encodeURIComponent(token) + '">' + esc(t('agr_open_btn')) + '</a></p>';
        } else {
          /* The confidentiality step signs IN the portal
             (Nov 25, 2026): the full CNDA text, filled with the
             partner's record values, and a typed signature —
             recorded as portal evidence by accept-nda, the same
             discipline as the agreement step above. The central
             CNDA page remains the public instrument. */
          bodyHtml += '<h2 class="pp-h2">' + esc(t('nda_step_t')) + '</h2><p class="pp-p">' + esc(t('nda_step_p')) + '</p>' +
            '<div id="pp-nda-step"><p class="pp-p pp-muted">' + esc(t('loading')) + '</p></div>';
        }
      } else {
        bodyHtml = '<p class="pp-p">' + esc(tf('agr_for', { name: d.contractor.name, company: d.contractor.company || '' })) + '</p>' +
          '<div class="pp-agreement">' + d.html + '</div>' +
          '<div class="pp-signbox"><label class="pp-label">' + esc(t('agr_typed')) + '</label>' +
          '<input class="pp-input" id="pp-agr-name"><label class="pp-checkline"><input type="checkbox" id="pp-agr-check"> ' + esc(t('agr_accept')) + '</label>' +
          '<p class="pp-error" id="pp-agr-error" hidden></p>' +
          '<button class="pp-btn" id="pp-agr-sign">' + esc(t('agr_sign_btn')) + '</button></div>' +
          '<p class="pp-p pp-muted">' + esc(t('agr_email_note')) + '</p>';
      }
      root.innerHTML = '<div class="pp-front"><div class="pp-front-hero"><img class="pp-front-logo" src="/assets/iec-logo.png" alt="IEC, Inc."><div class="pp-front-k">' + esc(t('front_hero_k')) + '</div>' +
        '<h1 class="pp-front-h">' + esc(t('agr_title')) + '</h1><p class="pp-front-p">' + esc(t('agr_expl')) + '</p></div>' +
        '<div class="pp-card" style="max-width:860px;margin:0 auto">' + bodyHtml + '</div></div>';
      var btn = document.getElementById('pp-agr-sign');
      if (btn) btn.addEventListener('click', function () {
        var err = document.getElementById('pp-agr-error');
        err.hidden = true;
        api({ action: 'accept-agreement', token: token, typedName: document.getElementById('pp-agr-name').value,
          accept: document.getElementById('pp-agr-check').checked === true }).then(function (r2) {
          if (r2.status === 200 && r2.body.ok) renderAgreement(token);
          else {
            err.textContent = r2.body && r2.body.error === 'name_mismatch' ? t('agr_name_mismatch') : t('agr_fail');
            err.hidden = false;
          }
        });
      });
      loadNdaStep(token);
    }).catch(function () { renderDoor(); });
  }

  /* The in-portal CNDA signing step (Nov 25, 2026): fetches the
     central text filled with the partner's record values and
     renders it with the typed-signature box. A signature
     already standing renders as its recorded line — never
     re-asked. */
  function loadNdaStep(token) {
    var box = document.getElementById('pp-nda-step');
    if (!box) return;
    api({ action: 'nda', token: token }, 'GET').then(function (res) {
      var el = document.getElementById('pp-nda-step');
      if (!el) return;
      if (res.status !== 200 || !res.body.ok) {
        el.innerHTML = '<p class="pp-error">' + esc(t('nda_fail')) + '</p>';
        return;
      }
      var d = res.body;
      if (d.ndaStatus === 'signed') { renderAgreement(token); return; }
      var docHtml = (d.sections || []).map(function (s, i) {
        return (i === 0 ? '' : '<h2>' + esc(s.title) + '</h2>') + '<p>' + esc(s.text) + '</p>';
      }).join('');
      el.innerHTML = '<div class="pp-agreement pp-cnda-doc">' + docHtml + '</div>' +
        '<div class="pp-signbox"><label class="pp-label">' + esc(t('nda_typed')) + '</label>' +
        '<input class="pp-input" id="pp-nda-name"><label class="pp-checkline"><input type="checkbox" id="pp-nda-check"> ' + esc(t('nda_accept')) + '</label>' +
        '<p class="pp-error" id="pp-nda-error" hidden></p>' +
        '<button class="pp-btn" id="pp-nda-sign">' + esc(t('nda_sign_btn')) + '</button></div>' +
        '<p class="pp-p pp-muted">' + esc(t('nda_email_note')) + '</p>';
      var nbtn = document.getElementById('pp-nda-sign');
      if (nbtn) nbtn.addEventListener('click', function () {
        var err = document.getElementById('pp-nda-error');
        err.hidden = true;
        api({ action: 'accept-nda', token: token, typedName: document.getElementById('pp-nda-name').value,
          accept: document.getElementById('pp-nda-check').checked === true }).then(function (r2) {
          if (r2.status === 200 && r2.body.ok) renderAgreement(token);
          else {
            err.textContent = r2.body && r2.body.error === 'name_mismatch' ? t('nda_name_mismatch') : t('nda_fail');
            err.hidden = false;
          }
        });
      });
    }).catch(function () {
      var el = document.getElementById('pp-nda-step');
      if (el) el.innerHTML = '<p class="pp-error">' + esc(t('nda_fail')) + '</p>';
    });
  }

  boot();
})();
