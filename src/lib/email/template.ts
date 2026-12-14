export interface ProcurementKPIs {
  totalSpend: string;
  totalPOs: number | string;
  momTrend: {
    value: string;
    isPositive: boolean;
  };
  approxSaving: string;
}

export interface PlantBreakdown {
  plant: string;
  pos: number | string;
  cost: string;
}

export interface ItemPriceVariation {
  item: string;
  lowest: string;
  highest: string;
}

export interface EmailTemplateData {
  recipientName: string;
  dateRangeText?: string;
  kpis?: ProcurementKPIs;
  plants?: PlantBreakdown[];
  itemVariations?: ItemPriceVariation[];
  logoSrc?: string;
  bgSrc?: string;
}

export function renderProcurementInsightsEmail(data: EmailTemplateData): string {
  const recipientName = data.recipientName || "Valued Colleague";
  const dateRangeText = data.dateRangeText || "Current Period";

  const kpis: ProcurementKPIs = data.kpis || {
    totalSpend: "Rs 102 M",
    totalPOs: 128,
    momTrend: { value: "+ 12.32%", isPositive: false },
    approxSaving: "Rs 15 M",
  };

  const plants: PlantBreakdown[] =
    data.plants && data.plants.length > 0
      ? data.plants
      : [
          { plant: "K017 – Construction Water Pipeline", pos: 128, cost: "Rs 55 M" },
          { plant: "OGDCL Jhal-Magsi", pos: 50, cost: "Rs 25 M" },
          { plant: "PGNIG Flowline Project", pos: 32, cost: "Rs 5 M" },
        ];

  const itemVariations: ItemPriceVariation[] =
    data.itemVariations && data.itemVariations.length > 0
      ? data.itemVariations
      : [
          { item: "Monthly Crane - 25 Tons", lowest: "350,000", highest: "960,000" },
          { item: 'Pipe Wrench 24"', lowest: "2,786", highest: "29,500" },
          { item: "H Beam", lowest: "4,420", highest: "7,040" },
        ];

  // High-performance Cloudflare CDN fallback for Titan and Gmail webmail compatibility
  const logoSrc = data.logoSrc || "cid:gasco_logo";
  const bgSrc = data.bgSrc || "https://procurement.gascoai.com/email/bg.jpg";

  return `<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>GASCO Engineering – Procurement Insights</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,600;1,700;1,800&display=swap" rel="stylesheet">
  <style>
    /* Reset styles */
    body, p, h1, h2, h3, table, td, div {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    body {
      background-color: #121214;
      font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #ffffff;
      padding: 20px 0;
      width: 100% !important;
      min-width: 100%;
    }
    table {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      border: 0;
      line-height: 100%;
      outline: none;
      text-decoration: none;
      -ms-interpolation-mode: bicubic;
    }

    /* Mobile responsiveness */
    @media only screen and (max-width: 640px) {
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 0 !important;
      }
      .mobile-padding {
        padding-left: 14px !important;
        padding-right: 14px !important;
      }
      .glass-panel-td {
        padding: 22px 14px !important;
        border-radius: 20px !important;
      }
      .header-col-left {
        display: block !important;
        width: 100% !important;
        text-align: center !important;
      }
      .header-col-right {
        display: block !important;
        width: 100% !important;
        text-align: center !important;
        margin-top: 14px !important;
      }
      .header-title-text {
        text-align: center !important;
      }
      .hi-heading {
        font-size: 36px !important;
      }
      .kpi-cell {
        display: inline-block !important;
        width: 48% !important;
        margin-bottom: 8px !important;
        padding: 0 3px !important;
      }
      .kpi-row {
        text-align: center !important;
      }
      .data-table th {
        font-size: 11.5px !important;
        padding: 8px 4px !important;
      }
      .data-table td {
        font-size: 11px !important;
        padding: 8px 5px !important;
      }
      .table-box-wrap {
        padding: 12px 10px !important;
        border-radius: 16px !important;
      }
    }

    .email-bg-cell {
      background-image: url(${bgSrc}) !important;
      background-size: cover !important;
      background-position: center top !important;
      background-repeat: no-repeat !important;
    }
  </style>
</head>
<body style="background-color: #121214; margin: 0; padding: 20px 0;">
  <center>
    <!-- Outer Wrapper Table -->
    <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #121214; margin: 0; padding: 0;">
      <tr>
        <td align="center" style="padding: 10px 0;">
          
          <!-- Outer Card Container (654px width) -->
          <table role="presentation" class="email-container" width="654" border="0" cellpadding="0" cellspacing="0" style="max-width: 654px; width: 100%; margin: 0 auto; border-radius: 22px; overflow: hidden; box-shadow: 0 16px 50px rgba(0,0,0,0.7);">
            <tr>
              <!-- Bulletproof background on master TD (supported by Titan, Gmail, Roundcube, Outlook Web) -->
              <td class="email-bg-cell" width="654" align="center" valign="top" bgcolor="#1a1a20" background="${bgSrc}" style="background-color: #1a1a20; background-image: url(${bgSrc}); background-size: cover; background-position: center top; background-repeat: no-repeat; border-radius: 22px; padding: 0;">
                
                <!--[if gte mso 9]>
                <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:654px;">
                  <v:fill type="tile" src="${bgSrc}" color="#1a1a20" />
                  <v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0">
                <![endif]-->

                <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse;">
                  
                  <!-- Top Accent Bar -->
                  <tr>
                    <td height="5" style="background: linear-gradient(90deg, #2fe39a 0%, #00b85e 40%, #0b0b0b 100%); font-size: 1px; line-height: 1px;">&nbsp;</td>
                  </tr>

      <!-- Header Section -->
      <tr>
        <td class="mobile-padding" style="padding: 42px 48px 24px 48px;">
          <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
            <tr>
              <!-- Brand & Logo -->
              <td class="header-col-left" align="left" valign="middle">
                <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                  <tr>
                    <td valign="middle" style="padding-right: 12px;">
                      <img src="${logoSrc}" alt="GASCO Logo" height="50" width="50" style="height: 50px; width: 50px; display: block; border: 0;" />
                    </td>
                    <td valign="middle" style="color: #ffffff; font-family: 'Poppins', Arial, sans-serif;">
                      <div style="font-weight: 700; font-size: 21px; line-height: 1.1; letter-spacing: 0.2px; text-shadow: 0 2px 6px rgba(0,0,0,0.6);">GASCO</div>
                      <div style="font-weight: 800; font-size: 25px; line-height: 1.1; letter-spacing: 0.1px; text-shadow: 0 2px 6px rgba(0,0,0,0.6);">Engineering</div>
                    </td>
                  </tr>
                </table>
              </td>

              <!-- Title & Date Range -->
              <td class="header-col-right" align="right" valign="middle">
                <div class="header-title-text" style="color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 21px; line-height: 1.25; text-align: right; text-shadow: 0 2px 6px rgba(0,0,0,0.6);">
                  Procurement Insights<br>
                  <span style="font-size: 14px; font-weight: 500; color: #e5e5e5;">(${dateRangeText})</span>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Frosted Glass Panel Container -->
      <tr>
        <td class="mobile-padding" style="padding: 0 42px 34px 42px;">
          <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: rgba(50, 50, 56, 0.68); background: linear-gradient(145deg, rgba(78, 78, 86, 0.72) 0%, rgba(38, 38, 44, 0.68) 100%); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-radius: 26px; border: 1.5px solid rgba(255, 255, 255, 0.25); box-shadow: 0 16px 45px rgba(0, 0, 0, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.25);">
            <tr>
              <td class="glass-panel-td" style="padding: 34px 26px;">

                <!-- Salutation: "Hi {Name}!" -->
                <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                  <tr>
                    <td align="center">
                      <div class="hi-heading" style="color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-size: 46px; line-height: 1.15; font-style: italic; font-weight: 300; letter-spacing: -0.5px; text-shadow: 0 3px 10px rgba(0,0,0,0.5);">
                        Hi <b style="font-weight: 800; font-style: italic;">${recipientName}!</b>
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- KPI Cards (4 Pills in a row, wraps to 2x2 on mobile) -->
                <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                  <tr class="kpi-row">
                    <!-- KPI 1: Total Spend -->
                    <td class="kpi-cell" width="24%" align="center" style="padding: 0 4px;">
                      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #19191b; background: rgba(22, 22, 25, 0.94); border-radius: 18px; padding: 13px 6px; border: 1px solid rgba(255, 255, 255, 0.12); box-shadow: 0 4px 14px rgba(0,0,0,0.35);">
                        <tr>
                          <td align="center">
                            <div style="color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-size: 21px; font-weight: 800; font-style: italic; line-height: 1.15; letter-spacing: -0.5px; white-space: nowrap;">
                              ${kpis.totalSpend}
                            </div>
                            <div style="color: #e5e5e5; font-family: 'Poppins', Arial, sans-serif; font-size: 12px; font-weight: 400; line-height: 1.2; margin-top: 4px;">
                              Total Spend
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>

                    <!-- KPI 2: Total POs -->
                    <td class="kpi-cell" width="24%" align="center" style="padding: 0 4px;">
                      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #19191b; background: rgba(22, 22, 25, 0.94); border-radius: 18px; padding: 13px 6px; border: 1px solid rgba(255, 255, 255, 0.12); box-shadow: 0 4px 14px rgba(0,0,0,0.35);">
                        <tr>
                          <td align="center">
                            <div style="color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-size: 21px; font-weight: 800; font-style: italic; line-height: 1.15; letter-spacing: -0.5px; white-space: nowrap;">
                              ${kpis.totalPOs}
                            </div>
                            <div style="color: #e5e5e5; font-family: 'Poppins', Arial, sans-serif; font-size: 12px; font-weight: 400; line-height: 1.2; margin-top: 4px;">
                              Total POs
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>

                    <!-- KPI 3: MoM Trend -->
                    <td class="kpi-cell" width="24%" align="center" style="padding: 0 4px;">
                      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #19191b; background: rgba(22, 22, 25, 0.94); border-radius: 18px; padding: 13px 6px; border: 1px solid rgba(255, 255, 255, 0.12); box-shadow: 0 4px 14px rgba(0,0,0,0.35);">
                        <tr>
                          <td align="center">
                            <div style="color: ${kpis.momTrend.isPositive ? "#2fe39a" : "#ff5a5a"}; font-family: 'Poppins', Arial, sans-serif; font-size: 21px; font-weight: 800; font-style: italic; line-height: 1.15; letter-spacing: -0.5px; white-space: nowrap;">
                              ${kpis.momTrend.value}
                            </div>
                            <div style="color: #e5e5e5; font-family: 'Poppins', Arial, sans-serif; font-size: 12px; font-weight: 400; line-height: 1.2; margin-top: 4px;">
                              MoM Trend
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>

                    <!-- KPI 4: Approx Saving -->
                    <td class="kpi-cell" width="24%" align="center" style="padding: 0 4px;">
                      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #19191b; background: rgba(22, 22, 25, 0.94); border-radius: 18px; padding: 13px 6px; border: 1px solid rgba(255, 255, 255, 0.12); box-shadow: 0 4px 14px rgba(0,0,0,0.35);">
                        <tr>
                          <td align="center">
                            <div style="color: #2fe39a; font-family: 'Poppins', Arial, sans-serif; font-size: 21px; font-weight: 800; font-style: italic; line-height: 1.15; letter-spacing: -0.5px; white-space: nowrap;">
                              ${kpis.approxSaving}
                            </div>
                            <div style="color: #e5e5e5; font-family: 'Poppins', Arial, sans-serif; font-size: 12px; font-weight: 400; line-height: 1.2; margin-top: 4px;">
                              Approx Saving
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- Box 1: Plants Breakdown Table -->
                <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" class="table-box-wrap" style="background-color: #19191b; background: rgba(20, 20, 23, 0.95); border-radius: 20px; padding: 16px 14px; margin-bottom: 22px; border: 1px solid rgba(255, 255, 255, 0.12); box-shadow: 0 6px 20px rgba(0,0,0,0.4);">
                  <tr>
                    <td>
                      <table class="data-table" role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse; border: 2px solid #ffffff;">
                        <thead>
                          <tr style="background: #e4e4e4;">
                            <th align="center" style="width: 44%; border: 2px solid #ffffff; background: #e4e4e4; color: #111111; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13.5px; padding: 11px 8px; text-transform: uppercase;">
                              Plant
                            </th>
                            <th align="center" style="width: 24%; border: 2px solid #ffffff; background: #e4e4e4; color: #111111; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13.5px; padding: 11px 8px; text-transform: uppercase;">
                              POs
                            </th>
                            <th align="center" style="width: 32%; border: 2px solid #ffffff; background: #e4e4e4; color: #111111; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13.5px; padding: 11px 8px; text-transform: uppercase;">
                              Cost
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          ${plants
                            .map(
                              (p) => `
                          <tr style="background: #1f1d1d;">
                            <td align="left" style="border: 2px solid #ffffff; background: #1f1d1d; color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 12px; padding: 11px 10px; line-height: 1.35; text-transform: uppercase;">
                              ${p.plant}
                            </td>
                            <td align="center" style="border: 2px solid #ffffff; background: #1f1d1d; color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13px; padding: 11px 8px;">
                              ${p.pos}
                            </td>
                            <td align="center" style="border: 2px solid #ffffff; background: #1f1d1d; color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13px; padding: 11px 8px;">
                              ${p.cost}
                            </td>
                          </tr>`
                            )
                            .join("")}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- Box 2: Item Lowest & Highest Cost Variations Table -->
                <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" class="table-box-wrap" style="background-color: #19191b; background: rgba(20, 20, 23, 0.95); border-radius: 20px; padding: 16px 14px; border: 1px solid rgba(255, 255, 255, 0.12); box-shadow: 0 6px 20px rgba(0,0,0,0.4);">
                  <tr>
                    <td>
                      <table class="data-table" role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse; border: 2px solid #ffffff;">
                        <thead>
                          <tr style="background: #e4e4e4;">
                            <th align="center" style="width: 44%; border: 2px solid #ffffff; background: #e4e4e4; color: #111111; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13.5px; padding: 11px 8px; text-transform: uppercase;">
                              Item Description
                            </th>
                            <th align="center" style="width: 28%; border: 2px solid #ffffff; background: #e4e4e4; color: #111111; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13.5px; padding: 11px 8px; text-transform: uppercase;">
                              Lowest Cost
                            </th>
                            <th align="center" style="width: 28%; border: 2px solid #ffffff; background: #e4e4e4; color: #111111; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13.5px; padding: 11px 8px; text-transform: uppercase;">
                              Highest Cost
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          ${itemVariations
                            .map(
                              (item) => `
                          <tr style="background: #1f1d1d;">
                            <td align="left" style="border: 2px solid #ffffff; background: #1f1d1d; color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 12px; padding: 11px 10px; line-height: 1.35; text-transform: uppercase;">
                              ${item.item}
                            </td>
                            <td align="center" style="border: 2px solid #ffffff; background: #1f1d1d; color: #2fe39a; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13px; padding: 11px 8px;">
                              ${item.lowest}
                            </td>
                            <td align="center" style="border: 2px solid #ffffff; background: #1f1d1d; color: #ffffff; font-family: 'Poppins', Arial, sans-serif; font-weight: 700; font-size: 13px; padding: 11px 8px;">
                              ${item.highest}
                            </td>
                          </tr>`
                            )
                            .join("")}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </table>

              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Footer Section -->
      <tr>
        <td align="center" class="mobile-padding" style="padding: 12px 30px 36px 30px;">
          <div style="color: #e5e5e5; font-family: 'Poppins', Arial, sans-serif; font-size: 13.5px; line-height: 1.6; text-align: center; text-shadow: 0 1px 4px rgba(0,0,0,0.6);">
            Keeping you informed, every step of the way.<br>
            <span style="font-size: 12px; color: #a0a0a0;">&copy; ${new Date().getFullYear()} GASCO Engineering. All rights reserved.</span>
          </div>
        </td>
      </tr>

                  <!-- Bottom Accent Line -->
                  <tr>
                    <td height="5" style="background: #0b0b0b; font-size: 1px; line-height: 1px;">&nbsp;</td>
                  </tr>

                </table>

                <!--[if gte mso 9]>
                  </v:textbox>
                </v:rect>
                <![endif]-->

              </td>
            </tr>
          </table>

        </td>
      </tr>
    </table>
  </center>
</body>
</html>`;
}
