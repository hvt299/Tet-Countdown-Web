import { Solar, Lunar } from "lunar-javascript";

export type TetState = {
    isTet: boolean;
    targetDate: number;
    currentLunarYear: number;
    lunarYearName: string;
};

const TIME_ZONE = "Asia/Ho_Chi_Minh";

/**
 * Lấy ngày hiện tại theo múi giờ Việt Nam.
 * Không chuyển Date thành chuỗi rồi parse lại, tránh lệch múi giờ.
 */
const getVietnamDateParts = (date: Date = new Date()) => {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "numeric",
        day: "numeric",
    }).formatToParts(date);

    const values: Record<string, number> = {};

    for (const part of parts) {
        if (part.type !== "literal") {
            values[part.type] = Number(part.value);
        }
    }

    return {
        year: values.year,
        month: values.month,
        day: values.day,
    };
};

/**
 * Tạo timestamp cho thời điểm địa phương tại Việt Nam.
 * Việt Nam sử dụng UTC+7, không áp dụng DST.
 * month sử dụng quy ước 1-12.
 */
const vietnamTimestamp = (
    year: number,
    month: number,
    day: number,
    hour = 0,
    minute = 0,
    second = 0
): number => {
    return Date.UTC(year, month - 1, day, hour - 7, minute, second);
};

const getCanChi = (year: number): string => {
    const CAN = [
        "Canh", "Tân", "Nhâm", "Quý", "Giáp",
        "Ất", "Bính", "Đinh", "Mậu", "Kỷ",
    ];

    const CHI = [
        "Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu",
        "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi",
    ];

    return `${CAN[year % 10]} ${CHI[year % 12]}`;
};

export const checkTetState = (previewOverride?: 'countdown' | 'tet' | null): TetState => {
    let preview = previewOverride;
    if (preview === undefined && typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const p = params.get('preview');
        if (p === 'tet') {
            preview = 'tet';
        } else if (p === 'countdown') {
            preview = 'countdown';
        }
    }

    const { year, month, day } = getVietnamDateParts();

    // Chuyển ngày hiện tại theo lịch dương sang lịch âm Việt Nam.
    const solar = Solar.fromYmd(year, month, day);
    const lunar = solar.getLunar();

    const lunarMonth = lunar.getMonth();
    const lunarDay = lunar.getDay();
    const lunarYear = lunar.getYear();

    const isActualTet =
        lunarMonth === 1 &&
        lunarDay >= 1 &&
        lunarDay <= 10;

    let isTet = isActualTet;
    if (preview === 'tet') {
        isTet = true;
    } else if (preview === 'countdown') {
        isTet = false;
    }

    // Nếu đang trong Mùng 1–10 thì giữ năm âm lịch hiện tại.
    // Các thời điểm còn lại hướng đến Tết âm lịch kế tiếp.
    let targetLunarYear = isTet
        ? lunarYear
        : lunarMonth > 1 || (lunarMonth === 1 && lunarDay > 10)
            ? lunarYear + 1
            : lunarYear;

    // Trong trường hợp preview countdown nhưng ngày thực tế đang là Tết,
    // hướng tới Tết năm sau để đồng hồ đếm ngược luôn hiển thị giá trị dương
    if (preview === 'countdown' && isActualTet) {
        targetLunarYear = lunarYear + 1;
    }

    const tetSolar = Lunar.fromYmd(
        targetLunarYear,
        1,
        1
    ).getSolar();

    const targetDate = vietnamTimestamp(
        tetSolar.getYear(),
        tetSolar.getMonth(),
        tetSolar.getDay()
    );

    return {
        isTet,
        targetDate,
        currentLunarYear: targetLunarYear,
        lunarYearName: getCanChi(targetLunarYear),
    };
};

/**
 * Chỉ giải mã payload JWT, KHÔNG xác minh chữ ký hoặc tính hợp lệ.
 * Backend vẫn phải xác minh token trước khi cấp quyền truy cập.
 */
export const parseJwt = (token: string) => {
    try {
        const segments = token.split(".");

        if (
            segments.length !== 3 ||
            !segments[1] ||
            !/^[A-Za-z0-9_-]+$/.test(segments[1])
        ) {
            return null;
        }

        const base64 = segments[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const paddedBase64 = base64.padEnd(
            base64.length + ((4 - (base64.length % 4)) % 4),
            "="
        );

        const binaryString = atob(paddedBase64);
        const bytes = Uint8Array.from(
            binaryString,
            (char) => char.charCodeAt(0)
        );

        const payload = new TextDecoder("utf-8", {
            fatal: true,
        }).decode(bytes);

        const parsed: unknown = JSON.parse(payload);

        if (
            parsed === null ||
            typeof parsed !== "object" ||
            Array.isArray(parsed)
        ) {
            return null;
        }

        return parsed;
    } catch {
        return null;
    }
};

/**
 * Ví dụ: 1500 -> 1K5, 1200000 -> 1Tr2.
 */
export const formatCoins = (coins: number): string => {
    if (!Number.isFinite(coins)) {
        return "0";
    }

    if (coins < 0) {
        return coins.toString();
    }

    if (coins >= 1_000_000) {
        const millions = Math.floor(coins / 1_000_000);
        const remainder = Math.floor((coins % 1_000_000) / 100_000);

        return remainder > 0
            ? `${millions}Tr${remainder}`
            : `${millions}Tr`;
    }

    if (coins >= 1_000) {
        const thousands = Math.floor(coins / 1_000);
        const remainder = Math.floor((coins % 1_000) / 100);

        return remainder > 0
            ? `${thousands}K${remainder}`
            : `${thousands}K`;
    }

    return coins.toString();
};