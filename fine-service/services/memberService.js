const axios = require("axios");

const MEMBER_SERVICE_URL = (process.env.MEMBER_SERVICE_URL || "").trim();
const TIMEOUT = Number(process.env.MEMBER_REQUEST_TIMEOUT_MS || 7000);

function assertUrl() {
  if (!MEMBER_SERVICE_URL) {
    throw new Error("MEMBER_SERVICE_URL kosong. Isi dulu di .env");
  }
}

async function postGraphQL(query, variables = {}) {
  assertUrl();

  const res = await axios.post(
    MEMBER_SERVICE_URL,
    { query, variables },
    {
      headers: { "Content-Type": "application/json" },
      timeout: TIMEOUT,
    }
  );

  if (res.data?.errors?.length) {
    const msg = res.data.errors.map((e) => e.message).join(" | ");
    const err = new Error(msg);
    err._gqlErrors = res.data.errors;
    throw err;
  }

  return res.data?.data ?? null;
}

// Normalizer biar resolvers enak dipake
function normalizeMember(raw) {
  if (!raw) return null;
  return {
    id: raw.id ?? null,                 // int
    nim: raw.member_id ?? null,         // NIM temenmu = member_id
    name: raw.name ?? null,
    role: raw.role ?? null,
    raw,
  };
}

/**
 * Ambil member by member_id (NIM) — sesuai schema temenmu
 * Query: member(member_id: String)
 */
async function getMemberById(memberId) {
  if (!memberId) throw new Error("memberId wajib diisi");

  // 1) Coba query "member" by member_id (ini yang paling tepat)
  try {
    const data = await postGraphQL(
      `
      query ($member_id: String!) {
        member(member_id: $member_id) {
          id
          member_id
          name
          role
          email
        }
      }
      `,
      { member_id: String(memberId) }
    );

    const raw = data?.member ?? null;
    return normalizeMember(raw);
  } catch (e) {
    // kalau 404/ngrok mati, errornya bakal masuk sini
    console.error("[memberService] error:", e.message);
    throw new Error("Gagal mengambil data member dari Member Service");
  }
}

module.exports = { getMemberById };
