// src/lib/interactiveLeadFlowService.ts
// Handles the interactive WhatsApp Click-to-WhatsApp Lead Generation Journey
// State is persisted directly on the Salesforce Lead record (WhatZupp_Labels__c)
// 1. Welcome + Interactive Buttons [Yes, I'm interested | Just exploring]
// 2. Service Selection [Salesforce, Zoho, Digital Marketing, Website/App Dev, Other IT]
// 3. Name Capture
// 4. Company Name Capture
// 5. Requirement Capture
// 6. Final Thank You Confirmation

import fs from 'fs';
import path from 'path';
import { SalesCloudConnector } from '@/lib/connectors/salesCloudConnector';
import { emitRealtimeMessage } from '@/lib/realtime';
import { getSalesCloudAccessToken } from '@/lib/salesCloudAuth';
import { normalizePhoneNumber } from '@/utils/phone';

export type LeadFlowStep =
  | 'STEP_INTEREST'
  | 'STEP_SERVICE'
  | 'STEP_NAME'
  | 'STEP_COMPANY'
  | 'STEP_REQUIREMENT'
  | 'COMPLETED';

export type ServiceKey = 'salesforce' | 'zoho' | 'marketing' | 'webapp' | 'other';

interface SalesforceLeadState {
  id: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  step?: LeadFlowStep;
  serviceKey?: ServiceKey;
  description?: string;
}

interface ServiceRichConfig {
  key: ServiceKey;
  label: string;
  bannerFile: string;
  publicUrl: string;
  headline: string;
  summary: string;
  linkBlock: string;
}

const APP_PUBLIC_ORIGIN = (process.env.NEXT_PUBLIC_APP_URL && process.env.NEXT_PUBLIC_APP_URL.startsWith('https://'))
  ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, '')
  : 'https://whatzupp.com';

const SERVICE_CONFIGS: Record<ServiceKey, ServiceRichConfig> = {
  salesforce: {
    key: 'salesforce',
    label: 'Salesforce Services',
    bannerFile: 'salesforce.jpg',
    publicUrl: `${APP_PUBLIC_ORIGIN}/service-banners/salesforce.jpg`,
    headline: '*Pentacloud Consulting — Salesforce Solutions*',
    summary:
      'Our certified Salesforce team helps streamline Sales, Service & Marketing Cloud with CRM implementation, custom automation, and seamless integrations.',
    linkBlock:
      'While our agent contacts you, explore more details about our Salesforce services here:\n👉 https://pentacloud.me/services/salesforce',
  },
  zoho: {
    key: 'zoho',
    label: 'Zoho Solutions',
    bannerFile: 'zoho.jpg',
    publicUrl: `${APP_PUBLIC_ORIGIN}/service-banners/zoho.jpg`,
    headline: '*Pentacloud Consulting — Zoho Solutions*',
    summary:
      'Our Zoho specialists deliver end-to-end Zoho CRM, Zoho Creator, and Zoho One implementations tailored to automate your workflows and accelerate growth.',
    linkBlock:
      'While our agent contacts you, explore more details about our Zoho solutions here:\n👉 https://pentacloud.me/services/zoho',
  },
  marketing: {
    key: 'marketing',
    label: 'Digital Marketing',
    bannerFile: 'digital-marketing.jpg',
    publicUrl: `${APP_PUBLIC_ORIGIN}/service-banners/digital-marketing.jpg`,
    headline: '*Pentacloud Consulting — Digital Marketing*',
    summary:
      'Our growth marketing team drives high-converting Meta & Google Ads campaigns, SEO, and targeted lead generation strategies built for measurable ROI.',
    linkBlock:
      'While our agent contacts you, explore more details about our Digital Marketing services here:\n👉 https://pentacloud.me/services/digital-marketing',
  },
  webapp: {
    key: 'webapp',
    label: 'Website / App Development',
    bannerFile: 'web-app.jpg',
    publicUrl: `${APP_PUBLIC_ORIGIN}/service-banners/web-app.jpg`,
    headline: '*Pentacloud Consulting — Web & App Development*',
    summary:
      'Our engineering team designs and builds fast, scalable custom websites and mobile applications tailored to your business goals.',
    linkBlock:
      'While our agent contacts you, explore more details about our Web & App Development services here:\n👉 Web Development: https://pentacloud.me/services/web\n👉 App Development: https://pentacloud.me/services/app',
  },
  other: {
    key: 'other',
    label: 'Other IT Services',
    bannerFile: 'other-it.jpg',
    publicUrl: `${APP_PUBLIC_ORIGIN}/service-banners/other-it.jpg`,
    headline: '*Pentacloud Consulting — IT & Cloud Solutions*',
    summary:
      'We help businesses scale with Salesforce, Zoho, custom software, cloud integrations, and end-to-end technology consulting.',
    linkBlock:
      'While our agent contacts you, explore more details about Pentacloud services here:\n👉 https://pentacloud.me/',
  },
};

// In-memory cache of Meta Media IDs for service banner images (avoids re-uploading on every send)
const bannerMediaIdCache = new Map<string, { id: string; expiresAt: number }>();

function resolveServiceKey(raw?: string, replyId?: string): ServiceKey {
  if (replyId === 'srv_salesforce') return 'salesforce';
  if (replyId === 'srv_zoho') return 'zoho';
  if (replyId === 'srv_marketing') return 'marketing';
  if (replyId === 'srv_webapp') return 'webapp';
  if (replyId === 'srv_other') return 'other';

  const s = (raw || '').toLowerCase();
  if (s.includes('salesforce') || /\bsf\b/.test(s)) return 'salesforce';
  if (s.includes('zoho')) return 'zoho';
  if (s.includes('marketing') || s.includes('seo') || s.includes('ads')) return 'marketing';
  if (s.includes('web') || s.includes('app')) return 'webapp';
  return 'other';
}

function buildLeadLabels(step: LeadFlowStep, serviceKey?: ServiceKey): string {
  return serviceKey ? `LEAD_FLOW:${step}|SRV:${serviceKey}` : `LEAD_FLOW:${step}`;
}

/**
 * Queries Salesforce for the existing Lead and extracts the flow state
 */
async function getLeadFromSalesforce(phone: string): Promise<SalesforceLeadState | null> {
  const cleanPhone = normalizePhoneNumber(phone);
  const safePhone = cleanPhone.replace(/'/g, "\\'");
  const last10 = cleanPhone.slice(-10);

  try {
    const scConnector = new SalesCloudConnector();
    const soql = `SELECT Id, FirstName, LastName, Company, Description, WhatZupp_Labels__c, Status FROM Lead WHERE (Phone = '${safePhone}' OR MobilePhone = '${safePhone}' OR Phone LIKE '%${last10}' OR MobilePhone LIKE '%${last10}') ORDER BY CreatedDate DESC LIMIT 1`;
    const records = await scConnector.execSoql(soql);

    if (records && records.length > 0) {
      const r = records[0];
      let step: LeadFlowStep | undefined = undefined;
      const labels = r.WhatZupp_Labels__c || '';

      if (labels.includes('LEAD_FLOW:STEP_INTEREST')) step = 'STEP_INTEREST';
      else if (labels.includes('LEAD_FLOW:STEP_SERVICE')) step = 'STEP_SERVICE';
      else if (labels.includes('LEAD_FLOW:STEP_NAME')) step = 'STEP_NAME';
      else if (labels.includes('LEAD_FLOW:STEP_COMPANY')) step = 'STEP_COMPANY';
      else if (labels.includes('LEAD_FLOW:STEP_REQUIREMENT')) step = 'STEP_REQUIREMENT';
      else if (labels.includes('LEAD_FLOW:COMPLETED')) step = 'COMPLETED';

      let serviceKey: ServiceKey | undefined = undefined;
      const srvTagMatch = labels.match(/\|SRV:(salesforce|zoho|marketing|webapp|other)/i);
      if (srvTagMatch) {
        serviceKey = srvTagMatch[1].toLowerCase() as ServiceKey;
      } else {
        const descMatch = (r.Description || '').match(/Selected Service:\s*([^\n]+)/i);
        if (descMatch) {
          serviceKey = resolveServiceKey(descMatch[1]);
        }
      }

      return {
        id: r.Id,
        firstName: r.FirstName,
        lastName: r.LastName,
        company: r.Company && r.Company !== '[Pending]' ? r.Company : undefined,
        step,
        serviceKey,
        description: r.Description,
      };
    }
  } catch (err) {
    console.error('[leadFlowService] getLeadFromSalesforce error:', err);
  }
  return null;
}

/**
 * Creates or retrieves a Lead in Salesforce for this phone number
 */
async function ensureLead(phone: string, referralHeadline?: string): Promise<string | undefined> {
  const cleanPhone = normalizePhoneNumber(phone);
  const existing = await getLeadFromSalesforce(cleanPhone);
  if (existing?.id) return existing.id;

  try {
    const scConnector = new SalesCloudConnector();
    const source = referralHeadline ? `Instagram Ad: ${referralHeadline.slice(0, 40)}` : 'WhatsApp Lead';
    const newLead = await scConnector.createLead({
      name: 'WhatsApp Prospect',
      phoneNumber: cleanPhone,
      company: '[Pending]',
      labels: 'LEAD_FLOW:STEP_INTEREST',
    });

    if (newLead && newLead.salesforceRecordId) {
      try {
        const { access_token, instance_url } = await getSalesCloudAccessToken();
        if (!access_token.startsWith('mock-')) {
          await fetch(`${instance_url}/services/data/v59.0/sobjects/Lead/${newLead.salesforceRecordId}`, {
            method: 'PATCH',
            headers: {
              Authorization: `Bearer ${access_token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              LeadSource: 'WhatsApp / Ad',
              Status: 'New',
              WhatZupp_Labels__c: 'LEAD_FLOW:STEP_INTEREST',
            }),
          });
        }
      } catch (patchErr) {
        console.warn('[leadFlowService] Failed to patch LeadSource on new lead:', patchErr);
      }
      return newLead.salesforceRecordId;
    }
  } catch (err) {
    console.error('[leadFlowService] ensureLead failed:', err);
  }
  return undefined;
}

/**
 * Updates Salesforce Lead record fields safely
 */
async function updateSalesforceLead(leadId: string, fields: Record<string, any>): Promise<void> {
  try {
    const { access_token, instance_url } = await getSalesCloudAccessToken();
    if (!access_token.startsWith('mock-')) {
      const res = await fetch(`${instance_url}/services/data/v59.0/sobjects/Lead/${leadId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fields),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error(`[leadFlowService] updateSalesforceLead failed (${res.status}): ${errText}`);
      } else {
        console.log(`[leadFlowService] Successfully updated Salesforce Lead ${leadId} with:`, Object.keys(fields));
      }
    }
  } catch (err) {
    console.error('[leadFlowService] Error updating Salesforce Lead:', err);
  }
}

/**
 * Uploads a local service banner image to Meta Media API (cached in memory for 12h).
 * Falls back cleanly to null so the caller can use the public HTTPS URL instead.
 */
async function uploadBannerToMeta(bannerFile: string, token: string, phoneId: string): Promise<string | null> {
  const cached = bannerMediaIdCache.get(bannerFile);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.id;
  }

  try {
    const filePath = path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', 'service-banners', bannerFile);
    if (!fs.existsSync(filePath)) {
      console.warn(`[leadFlowService] Banner file not found on disk: ${filePath}`);
      return null;
    }

    const fileBuffer = fs.readFileSync(filePath);
    const formData = new FormData();
    formData.append('messaging_product', 'whatsapp');
    const blob = new Blob([new Uint8Array(fileBuffer)], { type: 'image/jpeg' });
    formData.append('file', blob, bannerFile);
    formData.append('type', 'image/jpeg');

    const res = await fetch(`https://graph.facebook.com/v22.0/${phoneId}/media`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      if (data.id) {
        bannerMediaIdCache.set(bannerFile, {
          id: data.id,
          expiresAt: Date.now() + 12 * 60 * 60 * 1000,
        });
        console.log(`[leadFlowService] Uploaded banner "${bannerFile}" to Meta Media API (${data.id})`);
        return data.id;
      }
    } else {
      const errText = await res.text().catch(() => '');
      console.warn(`[leadFlowService] Meta media upload failed for "${bannerFile}" (${res.status}): ${errText}`);
    }
  } catch (err) {
    console.warn(`[leadFlowService] Error uploading banner "${bannerFile}":`, err);
  }

  return null;
}

/**
 * Sends a raw Meta WhatsApp Graph API payload and logs it to Salesforce
 */
async function sendWhatsAppAndLogToSalesforce(params: {
  to: string;
  payload: any;
  displayText: string;
  leadId?: string;
  fallbackTextPayload?: any;
  mediaType?: string;
  metaMediaId?: string;
}): Promise<{ success: boolean; messageId: string }> {
  const { to, payload, displayText, leadId, fallbackTextPayload } = params;
  const cleanPhone = normalizePhoneNumber(to);
  const token = process.env.WHATSAPP_ACCESS_TOKEN || process.env.NEXT_PUBLIC_WHATSAPP_ACCESS_TOKEN || '';
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || process.env.NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER_ID || '';

  let messageId = `wamid.flow.${Date.now()}.${Math.floor(Math.random() * 1000)}`;
  let sentMediaType = params.mediaType;

  if (token && phoneId) {
    try {
      payload.messaging_product = 'whatsapp';
      payload.recipient_type = 'individual';
      payload.to = cleanPhone.replace(/\D/g, '');

      const response = await fetch(`https://graph.facebook.com/v22.0/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const resData = await response.json();
        if (resData.messages?.[0]?.id) {
          messageId = resData.messages[0].id;
          console.log(`[leadFlowService] WhatsApp message sent successfully (${messageId})`);
        }
      } else {
        const errData = await response.json().catch(() => ({}));
        console.error('[leadFlowService] Meta API error:', JSON.stringify(errData));

        // Automatic fallback to rich text + link preview if image send failed
        if (fallbackTextPayload) {
          console.log('[leadFlowService] Retrying Step 6 with text fallback payload...');
          fallbackTextPayload.messaging_product = 'whatsapp';
          fallbackTextPayload.recipient_type = 'individual';
          fallbackTextPayload.to = cleanPhone.replace(/\D/g, '');

          const fbRes = await fetch(`https://graph.facebook.com/v22.0/${phoneId}/messages`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(fallbackTextPayload),
          });
          if (fbRes.ok) {
            const fbData = await fbRes.json();
            if (fbData.messages?.[0]?.id) {
              messageId = fbData.messages[0].id;
              sentMediaType = undefined;
              console.log(`[leadFlowService] Fallback text message sent (${messageId})`);
            }
          }
        }
      }
    } catch (sendErr) {
      console.error('[leadFlowService] Network error sending to Meta:', sendErr);
    }
  } else {
    console.warn('[leadFlowService] Meta credentials missing. Using simulated wamid.');
  }

  // 1. Save outbound message to Salesforce WhatsApp_Message__c
  try {
    const scConnector = new SalesCloudConnector();
    await scConnector.saveOutboundMessage({
      messageId,
      recipientPhone: cleanPhone,
      content: displayText,
      leadId,
      status: 'SENT',
      mediaType: sentMediaType,
      metaMediaId: sentMediaType ? params.metaMediaId : undefined,
    });
  } catch (sfErr) {
    console.warn('[leadFlowService] Failed to save outbound message to Salesforce:', sfErr);
  }

  // 2. Emit real-time SSE event to LWC chat
  try {
    emitRealtimeMessage(cleanPhone, {
      id: messageId,
      content: displayText,
      timestamp: new Date().toISOString(),
      sender: 'user',
      status: 'DELIVERED',
      recipientId: cleanPhone,
      mediaType: sentMediaType,
      mediaId: sentMediaType ? params.metaMediaId : undefined,
    }, 'salescloud-ws-1');
  } catch (sseErr) {
    console.warn('[leadFlowService] SSE emit failed:', sseErr);
  }

  return { success: true, messageId };
}

/**
 * Step 1: Send Welcome Message with Interactive Buttons
 */
export async function sendStep1Welcome(phone: string, referralHeadline?: string): Promise<void> {
  const cleanPhone = normalizePhoneNumber(phone);
  const leadId = await ensureLead(cleanPhone, referralHeadline);

  if (leadId) {
    await updateSalesforceLead(leadId, {
      WhatZupp_Labels__c: 'LEAD_FLOW:STEP_INTEREST',
    });
  }

  const welcomeText =
    "Hello! 👋 Welcome to Pentacloud Consulting.\n\n" +
    "Thank you for reaching out to us. We help businesses with Salesforce, Zoho, Digital Marketing, and Technology solutions.\n\n" +
    "May I know if you're currently looking for any business solution or service from our team?";

  const payload = {
    type: 'interactive',
    interactive: {
      type: 'button',
      body: {
        text: welcomeText,
      },
      action: {
        buttons: [
          {
            type: 'reply',
            reply: {
              id: 'btn_yes_interested',
              title: "Yes, I'm interested",
            },
          },
          {
            type: 'reply',
            reply: {
              id: 'btn_just_exploring',
              title: 'Just exploring',
            },
          },
        ],
      },
    },
  };

  const displayText = `${welcomeText}\n[Buttons: Yes, I'm interested | Just exploring]`;
  await sendWhatsAppAndLogToSalesforce({ to: cleanPhone, payload, displayText, leadId });
}

/**
 * Step 2: Send Services List
 */
export async function sendStep2Services(phone: string, leadId?: string): Promise<void> {
  const cleanPhone = normalizePhoneNumber(phone);
  const promptText = "Certainly! We'd be happy to assist you. 😊\nMay I know which service you're looking for?";

  if (leadId) {
    await updateSalesforceLead(leadId, {
      WhatZupp_Labels__c: 'LEAD_FLOW:STEP_SERVICE',
    });
  }

  const payload = {
    type: 'interactive',
    interactive: {
      type: 'list',
      header: {
        type: 'text',
        text: 'Pentacloud Services',
      },
      body: {
        text: promptText,
      },
      footer: {
        text: 'Tap below to choose',
      },
      action: {
        button: 'Select a Service',
        sections: [
          {
            title: 'Our Key Offerings',
            rows: [
              { id: 'srv_salesforce', title: 'Salesforce Services', description: 'CRM implementation & customization' },
              { id: 'srv_zoho', title: 'Zoho Solutions', description: 'Zoho CRM, Creator & One suite' },
              { id: 'srv_marketing', title: 'Digital Marketing', description: 'Meta & Google Ads, SEO, Lead Gen' },
              { id: 'srv_webapp', title: 'Website / App Dev', description: 'Custom Web & Mobile applications' },
              { id: 'srv_other', title: 'Other IT Services', description: 'Consulting & Cloud integrations' },
            ],
          },
        ],
      },
    },
  };

  const displayText = `${promptText}\n[Options: Salesforce Services | Zoho Solutions | Digital Marketing | Website / App Dev | Other IT Services]`;
  await sendWhatsAppAndLogToSalesforce({ to: cleanPhone, payload, displayText, leadId });
}

/**
 * Step 3: Ask Customer Name
 */
export async function sendStep3AskName(phone: string, leadId?: string, serviceKey?: ServiceKey): Promise<void> {
  const cleanPhone = normalizePhoneNumber(phone);
  const promptText = 'Thank you for sharing that. May I know your name, please?';

  if (leadId) {
    await updateSalesforceLead(leadId, {
      WhatZupp_Labels__c: buildLeadLabels('STEP_NAME', serviceKey),
    });
  }

  const payload = {
    type: 'text',
    text: { preview_url: false, body: promptText },
  };

  await sendWhatsAppAndLogToSalesforce({ to: cleanPhone, payload, displayText: promptText, leadId });
}

/**
 * Step 4: Ask Company Name
 */
export async function sendStep4AskCompany(phone: string, customerName: string, leadId?: string, serviceKey?: ServiceKey): Promise<void> {
  const cleanPhone = normalizePhoneNumber(phone);
  const promptText = `Thank you, ${customerName}. 😊\nMay I also know the name of your company or business?`;

  if (leadId) {
    await updateSalesforceLead(leadId, {
      WhatZupp_Labels__c: buildLeadLabels('STEP_COMPANY', serviceKey),
    });
  }

  const payload = {
    type: 'text',
    text: { preview_url: false, body: promptText },
  };

  await sendWhatsAppAndLogToSalesforce({ to: cleanPhone, payload, displayText: promptText, leadId });
}

/**
 * Step 5: Ask Requirement
 */
export async function sendStep5AskRequirement(phone: string, leadId?: string, serviceKey?: ServiceKey): Promise<void> {
  const cleanPhone = normalizePhoneNumber(phone);
  const promptText =
    "Could you briefly tell us what you're looking to achieve or what kind of support you need? This will help us connect you with the right team.";

  if (leadId) {
    await updateSalesforceLead(leadId, {
      WhatZupp_Labels__c: buildLeadLabels('STEP_REQUIREMENT', serviceKey),
    });
  }

  const payload = {
    type: 'text',
    text: { preview_url: false, body: promptText },
  };

  await sendWhatsAppAndLogToSalesforce({ to: cleanPhone, payload, displayText: promptText, leadId });
}

/**
 * Step 6: Send Final Thank You Confirmation with Service Banner Image + Content + Website Link
 */
export async function sendStep6Confirmation(
  phone: string,
  leadId?: string,
  selectedService?: string,
  serviceKeyOverride?: ServiceKey
): Promise<void> {
  const cleanPhone = normalizePhoneNumber(phone);
  const key = serviceKeyOverride || resolveServiceKey(selectedService);
  const cfg = SERVICE_CONFIGS[key] || SERVICE_CONFIGS.other;

  const confirmText =
    `${cfg.headline}\n\n` +
    `Thank you so much for sharing these details with us. 🙏\n` +
    `${cfg.summary}\n\n` +
    `${cfg.linkBlock}\n\n` +
    `We appreciate your interest in Pentacloud and look forward to speaking with you!`;

  if (leadId) {
    await updateSalesforceLead(leadId, {
      WhatZupp_Labels__c: buildLeadLabels('COMPLETED', key),
      Status: 'Working - Contacted',
    });
  }

  const token = process.env.WHATSAPP_ACCESS_TOKEN || process.env.NEXT_PUBLIC_WHATSAPP_ACCESS_TOKEN || '';
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || process.env.NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER_ID || '';

  const uploadedMediaId = (token && phoneId)
    ? await uploadBannerToMeta(cfg.bannerFile, token, phoneId)
    : null;

  const imagePayload = {
    type: 'image',
    image: {
      ...(uploadedMediaId ? { id: uploadedMediaId } : { link: cfg.publicUrl }),
      caption: confirmText.slice(0, 1024),
    },
  };

  const fallbackTextPayload = {
    type: 'text',
    text: { preview_url: true, body: confirmText },
  };

  await sendWhatsAppAndLogToSalesforce({
    to: cleanPhone,
    payload: imagePayload,
    displayText: confirmText,
    leadId,
    fallbackTextPayload,
    mediaType: 'image',
    metaMediaId: uploadedMediaId || undefined,
  });
}

/**
 * Handle "Just Exploring" Response
 */
export async function handleJustExploring(phone: string, leadId?: string): Promise<void> {
  const cleanPhone = normalizePhoneNumber(phone);
  const replyText =
    "No problem at all! Feel free to explore our solutions on our website: https://pentacloud.com or message us here anytime you'd like to connect. Have a wonderful day! 😊";

  if (leadId) {
    await updateSalesforceLead(leadId, {
      WhatZupp_Labels__c: 'LEAD_FLOW:JUST_EXPLORING',
      Status: 'Open - Not Contacted',
      Description: 'Inbound lead contacted via WhatsApp, selected "Just Exploring".',
    });
  }

  const payload = {
    type: 'text',
    text: { preview_url: false, body: replyText },
  };

  await sendWhatsAppAndLogToSalesforce({ to: cleanPhone, payload, displayText: replyText, leadId });
}

/**
 * Main Handler called by Webhook on incoming messages
 * State is read directly from the Salesforce Lead record!
 */
export async function handleLeadFlowMessage(params: {
  phone: string;
  contentText: string;
  interactiveReplyId?: string;
  referralHeadline?: string;
  leadId?: string;
}): Promise<boolean> {
  const { phone, contentText, interactiveReplyId, referralHeadline } = params;
  const cleanPhone = normalizePhoneNumber(phone);
  const text = contentText.trim();
  const lowerText = text.toLowerCase();

  // 1. Check if user wants to start/restart the flow with a standalone greeting or ad referral
  const isStandaloneGreeting =
    /^(hi+|hello+|helo+|hey+|start|menu|restart|reset|get\s*started)[!.\s]*$/i.test(lowerText) &&
    !interactiveReplyId;

  if (
    isStandaloneGreeting ||
    lowerText.includes('saw your ad') ||
    lowerText.includes('welcome to pentacloud') ||
    !!referralHeadline
  ) {
    console.log(`[leadFlowService] Step 1 Welcome triggered for ${cleanPhone} (Trigger: "${text}")`);
    await sendStep1Welcome(cleanPhone, referralHeadline);
    return true;
  }

  // 2. Fetch current Lead state from Salesforce
  const lead = await getLeadFromSalesforce(cleanPhone);
  const currentLeadId = lead?.id || params.leadId;
  const currentStep = lead?.step;

  console.log(`[leadFlowService] Processing for ${cleanPhone}: text="${text}", replyId="${interactiveReplyId}", sfStep="${currentStep}", srv="${lead?.serviceKey || ''}"`);

  // ─── STEP 1 BRANCH: User clicked or typed "Yes, I'm interested" / "Just exploring" ───
  if (interactiveReplyId === 'btn_yes_interested' || lowerText === "yes, i'm interested" || lowerText === 'yes') {
    console.log(`[leadFlowService] Step 1 -> Step 2: User interested (${cleanPhone})`);
    await sendStep2Services(cleanPhone, currentLeadId);
    return true;
  }

  if (interactiveReplyId === 'btn_just_exploring' || lowerText === 'just exploring' || lowerText === 'exploring') {
    console.log(`[leadFlowService] Step 1 -> Exploring (${cleanPhone})`);
    await handleJustExploring(cleanPhone, currentLeadId);
    return true;
  }

  // ─── STEP 2 BRANCH: User selected a service ───
  const isServiceOption =
    interactiveReplyId?.startsWith('srv_') ||
    currentStep === 'STEP_SERVICE' ||
    (currentStep === 'STEP_INTEREST' && (lowerText.includes('salesforce') || /\bsf\b/.test(lowerText) || lowerText.includes('zoho') || lowerText.includes('marketing') || lowerText.includes('web') || lowerText.includes('app') || lowerText.includes('dev')));

  if (isServiceOption) {
    const serviceKey = resolveServiceKey(text, interactiveReplyId);
    const serviceCfg = SERVICE_CONFIGS[serviceKey];
    const selectedService = serviceCfg.label;

    console.log(`[leadFlowService] Step 2 -> Step 3: Service selected "${selectedService}" [key=${serviceKey}] (${cleanPhone})`);

    if (currentLeadId) {
      await updateSalesforceLead(currentLeadId, {
        Description: `Selected Service: ${selectedService}`,
        WhatZupp_Labels__c: buildLeadLabels('STEP_NAME', serviceKey),
      });
    }

    await sendStep3AskName(cleanPhone, currentLeadId, serviceKey);
    return true;
  }

  // ─── STEP 3 BRANCH: Capturing Customer Name ───
  if (currentStep === 'STEP_NAME') {
    const rawName = text.trim();
    const parts = rawName.split(/\s+/);
    const firstName = parts[0] || 'Prospect';
    const lastName = parts.length > 1 ? parts.slice(1).join(' ') : 'Contact';

    console.log(`[leadFlowService] Step 3 -> Step 4: Name captured "${rawName}" (${cleanPhone})`);

    if (currentLeadId) {
      await updateSalesforceLead(currentLeadId, {
        FirstName: firstName,
        LastName: lastName,
        WhatZupp_Labels__c: buildLeadLabels('STEP_COMPANY', lead?.serviceKey),
      });
    }

    await sendStep4AskCompany(cleanPhone, firstName, currentLeadId, lead?.serviceKey);
    return true;
  }

  // ─── STEP 4 BRANCH: Capturing Company Name ───
  if (currentStep === 'STEP_COMPANY') {
    const company = text.trim() || 'Pentacloud Prospect';

    console.log(`[leadFlowService] Step 4 -> Step 5: Company captured "${company}" (${cleanPhone})`);

    if (currentLeadId) {
      await updateSalesforceLead(currentLeadId, {
        Company: company,
        WhatZupp_Labels__c: buildLeadLabels('STEP_REQUIREMENT', lead?.serviceKey),
      });
    }

    await sendStep5AskRequirement(cleanPhone, currentLeadId, lead?.serviceKey);
    return true;
  }

  // ─── STEP 5 BRANCH: Capturing Requirement ───
  if (currentStep === 'STEP_REQUIREMENT') {
    const requirement = text.trim();

    console.log(`[leadFlowService] Step 5 -> Step 6: Requirement captured (${cleanPhone})`);

    let selectedService = '';
    const match = (lead?.description || '').match(/Selected Service:\s*([^\n]+)/i);
    if (match) {
      selectedService = match[1].trim();
    }

    if (currentLeadId) {
      const existingDesc = lead?.description ? `${lead.description}\n` : '';
      await updateSalesforceLead(currentLeadId, {
        Description: `${existingDesc}Requirement: ${requirement}\nCaptured via Pentacloud Interactive WhatsApp Flow.`,
        Status: 'Working - Contacted',
        WhatZupp_Labels__c: buildLeadLabels('COMPLETED', lead?.serviceKey),
      });
    }

    await sendStep6Confirmation(cleanPhone, currentLeadId, selectedService, lead?.serviceKey);
    return true;
  }

  // ─── NEW USER FALLBACK: Start Step 1 if no lead exists yet ───
  if (!lead) {
    console.log(`[leadFlowService] Starting new Lead Flow for ${cleanPhone} (Trigger: "${text}")`);
    await sendStep1Welcome(cleanPhone, referralHeadline);
    return true;
  }

  return false;
}
