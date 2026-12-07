// Layanan Integrasi WhatsApp Gateway (Fonnte) untuk Sistem AirWatch STIKOM El Rahma

export const DEFAULT_WA_SENDER = '6289667044994' // +62 896-6704-4994

const DEFAULT_CONFIG = {
  sender: DEFAULT_WA_SENDER,
  token: '',
  target: '081298765432',
  threshold: 150, // μg/m³ (Batas Tidak Sehat)
  autoAlertEnabled: true,
  cooldownMinutes: 5,
}

/**
 * Normalisasi nomor WhatsApp (menghapus spasi, tanda hubung, dan awalan '+')
 * Mendukung multi-nomor dipisahkan koma (misal: "+62 812-3456-7890, 085711112222")
 */
export const normalizePhoneNumbers = (raw = '') => {
  return String(raw)
    .split(',')
    .map((num) => num.replace(/[\s\-()+]/g, '').trim())
    .map((num) => (num.startsWith('0') ? '62' + num.slice(1) : num))
    .filter(Boolean)
    .join(',')
}

export const formatDisplayPhone = (raw = '') => {
  const digits = String(raw).replace(/\D/g, '')
  if (digits === '6289667044994' || digits === '089667044994') {
    return '+62 896-6704-4994'
  }
  return raw
}

export const getWhatsAppConfig = () => {
  try {
    const saved = localStorage.getItem('airwatch_wa_config')
    if (saved) {
      const parsed = JSON.parse(saved)
      return {
        ...DEFAULT_CONFIG,
        ...parsed,
        sender: parsed.sender || DEFAULT_WA_SENDER,
      }
    }
  } catch (e) {
    console.warn('Gagal membaca konfigurasi WhatsApp:', e)
  }
  return DEFAULT_CONFIG
}

export const saveWhatsAppConfig = (cfg) => {
  try {
    localStorage.setItem('airwatch_wa_config', JSON.stringify(cfg))
  } catch (e) {
    console.warn('Gagal menyimpan konfigurasi WhatsApp:', e)
  }
}

export const getWhatsAppLogs = () => {
  try {
    const logs = localStorage.getItem('airwatch_wa_logs')
    if (logs) return JSON.parse(logs)
  } catch (e) {
    console.warn('Gagal membaca log WhatsApp:', e)
  }
  return []
}

export const addWhatsAppLog = (entry) => {
  try {
    const current = getWhatsAppLogs()
    const updated = [
      {
        id: Date.now(),
        timestamp: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }),
        ...entry,
      },
      ...current,
    ].slice(0, 50) // Simpan 50 log terbaru
    localStorage.setItem('airwatch_wa_logs', JSON.stringify(updated))
    return updated
  } catch (e) {
    console.warn('Gagal menambahkan log WhatsApp:', e)
    return []
  }
}

export const clearWhatsAppLogs = () => {
  localStorage.removeItem('airwatch_wa_logs')
}

// Format template pesan peringatan dini standar
export const formatAlertMessage = ({
  pm25,
  status,
  time,
  location = 'Area Parkir STIKOM El Rahma Bogor',
  sender = DEFAULT_WA_SENDER,
  isTest = false,
}) => {
  const header = isTest
    ? '🚨 *[TEST PERINGATAN AIRWATCH - STIKOM EL RAHMA]*'
    : '⚠️ *PERINGATAN DINI KUALITAS UDARA - STIKOM EL RAHMA*'

  return `${header}

📍 *Lokasi:* ${location}
⏰ *Waktu:* ${time || new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'}
📊 *Konsentrasi Debu (PM2.5):* ${pm25} μg/m³
🏷️ *Kategori ISPU:* ${status || (pm25 > 150 ? 'Sangat Tidak Sehat' : pm25 > 100 ? 'Tidak Sehat' : 'Sedang')}

📋 *Saran Tindakan Cepat:*
1. Nyalakan sirkulasi / blower area parkir.
2. Himbau mahasiswa dan tamu untuk mematikan mesin kendaraan saat memarkir.
3. Petugas keamanan disarankan menggunakan masker standar respiratori.
4. Kurangi antrean kendaraan pada gerbang masuk/keluar parkir.

_Dikirim otomatis oleh Sistem Monitoring AirWatch (${formatDisplayPhone(sender)})._`
}

// Kirim pesan WhatsApp melalui Fonnte API dari nomor pengirim ke nomor penerima lain
export const sendWhatsAppMessage = async ({ sender, target, message, token }) => {
  const cfg = getWhatsAppConfig()
  const activeSender = sender || cfg.sender || DEFAULT_WA_SENDER
  const activeToken = token || cfg.token
  const rawTarget = target !== undefined ? target : cfg.target
  const normalizedTarget = normalizePhoneNumbers(rawTarget)

  if (!normalizedTarget) {
    return { success: false, message: 'Nomor WhatsApp tujuan (penerima) wajib diisi.' }
  }

  // Jika token Fonnte asli diisi, kirim langsung ke endpoint resmi Fonnte
  if (activeToken && activeToken.trim() !== '' && activeToken !== 'WHATSAPP_API_TOKEN') {
    try {
      const formData = new FormData()
      formData.append('target', normalizedTarget)
      formData.append('message', message)
      formData.append('countryCode', '62')

      const response = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: {
          Authorization: activeToken.trim(),
        },
        body: formData,
      })

      const data = await response.json()

      if (data.status) {
        addWhatsAppLog({
          sender: formatDisplayPhone(activeSender),
          target: rawTarget,
          status: 'Terkirim (Fonnte API)',
          success: true,
          preview: message.slice(0, 90) + '...',
        })
        return {
          success: true,
          message: `Pesan WhatsApp berhasil dikirim dari ${formatDisplayPhone(activeSender)} ke ${rawTarget}`,
          data,
        }
      } else {
        addWhatsAppLog({
          sender: formatDisplayPhone(activeSender),
          target: rawTarget,
          status: 'Gagal (' + (data.reason || 'Token / Kuota Fonnte Habis') + ')',
          success: false,
          preview: message.slice(0, 90) + '...',
        })
        return { success: false, message: data.reason || 'Gagal mengirim pesan melalui Fonnte.', data }
      }
    } catch (err) {
      console.warn('Fonnte fetch error:', err)
      addWhatsAppLog({
        sender: formatDisplayPhone(activeSender),
        target: rawTarget,
        status: 'Gagal Koneksi API Fonnte',
        success: false,
        preview: message.slice(0, 90) + '...',
      })
      return { success: false, message: 'Gagal menghubungi server Fonnte (periksa koneksi internet).' }
    }
  }

  // Mode Simulasi (untuk demonstrasi / presentasi sebelum token Fonnte device pengirim dimasukkan)
  await new Promise((r) => setTimeout(r, 600))
  addWhatsAppLog({
    sender: formatDisplayPhone(activeSender),
    target: rawTarget,
    status: 'Simulasi Terkirim (Demo Gateway)',
    success: true,
    preview: message.slice(0, 90) + '...',
  })

  return {
    success: true,
    isSimulation: true,
    message: `[Simulasi Sukses] Peringatan dari ${formatDisplayPhone(activeSender)} berhasil diarahkan ke ${rawTarget} (Masukkan Token Fonnte device pengirim untuk kirim riil).`,
  }
}

// Logika pemantauan auto-alert dengan perlindungan anti-spam (cooldown)
let lastAlertTimestamp = 0

export const evaluateAndAutoAlert = async (currentPm25) => {
  const cfg = getWhatsAppConfig()
  if (!cfg.autoAlertEnabled) return null

  const threshold = Number(cfg.threshold) || 150
  if (currentPm25 <= threshold) return null

  const now = Date.now()
  const cooldownMs = (cfg.cooldownMinutes || 5) * 60 * 1000

  if (now - lastAlertTimestamp < cooldownMs) {
    return null
  }

  lastAlertTimestamp = now
  const msg = formatAlertMessage({
    pm25: currentPm25,
    status: currentPm25 > 200 ? 'Sangat Tidak Sehat' : 'Tidak Sehat',
    sender: cfg.sender,
    isTest: false,
  })

  return await sendWhatsAppMessage({
    sender: cfg.sender,
    target: cfg.target,
    message: msg,
    token: cfg.token,
  })
}
