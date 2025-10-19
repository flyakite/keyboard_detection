const PROP_BEARER = 'Bearer token'; // store the same token here

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');

    // Check auth token from body (avoids CORS preflight)
    const authToken = body._auth || '';
    if (!authToken || authToken !== PROP_BEARER) {
      return _resp({ ok:false, error:'unauthorized' }, 401);
    }

    // Flatten data for readability
    const env = body.env || {};
    const det = body.detection || {};
    const hits = (body.keyProbeEvents || []).filter(ev =>
      ['IntlYen','IntlRo','NonConvert','Convert','KanaMode'].indexOf(ev.code) >= 0
    ).map(ev => ev.code).join(' ');

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sheet1');
    sheet.appendRow([
      new Date(),
      body.store || '',
      body.model || '',
      det.isLikelyJIS ? 'Likely JIS' : (det.supported ? 'Not Detected' : 'Unknown'),
      JSON.stringify(det.signals || {}),
      hits,
      (env.brands || '') + ' | ' + (env.os || '') + ' | ' + (env.platformRaw || '') + ' | DPR ' + (body.display?.devicePixelRatio || ''),
      body.notes || ''
    ]);

    return _resp({ ok:true });
  } catch (err) {
    return _resp({ ok:false, error:String(err) }, 500);
  }
}

function _resp(obj, code) {
  const out = ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader('Access-Control-Allow-Origin', '*');
  if (code && out.setStatusCode) out.setStatusCode(code);
  return out;
}
