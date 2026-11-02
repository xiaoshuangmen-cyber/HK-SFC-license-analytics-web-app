#!/usr/bin/env python3
"""
自动扫描 data/ 目录下最新的 SFC 持牌公司名单 Excel 文件，
并生成纯静态前端所需的 default_data.js
"""
import glob
import json
import os
import re
import openpyxl

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), 'default_data.js')

def find_latest_excel():
    pattern = os.path.join(DATA_DIR, 'SFC_持牌公司名单_*.xlsx')
    files = glob.glob(pattern)
    if not files:
        raise FileNotFoundError(f"未在 {DATA_DIR} 找到匹配的 SFC_持牌公司名单_*.xlsx 文件")
    # 按文件名中的时间戳降序排序
    def extract_ts(path):
        match = re.search(r'(\d{8}_\d{6})', os.path.basename(path))
        return match.group(1) if match else ''
    files.sort(key=extract_ts, reverse=True)
    return files[0]

def parse_excel_to_js(excel_path):
    print(f"正在读取最新的 Excel 文件: {excel_path} ...")
    wb = openpyxl.load_workbook(excel_path, data_only=True)
    sheet = wb.active
    rows = list(sheet.iter_rows(values_only=True))
    headers = rows[0]
    data = rows[1:]

    records = []
    capture_time = None

    for r in data:
        ceref = str(r[0]).strip() if r[0] else ''
        name_en = str(r[1]).strip() if r[1] else ''
        name_zh = str(r[2]).strip() if r[2] else (str(r[3]).strip() if r[3] else '')
        url = str(r[4]).strip() if r[4] else ''
        is_bank = 1 if (r[6] and '是' in str(r[6])) else 0
        lic_types = str(r[7]).strip() if r[7] else ''
        no_asset = 1 if (r[10] and 'Yes' in str(r[10])) else 0
        activities = str(r[13]).strip() if r[13] else ''
        d1 = str(r[14]).strip() if r[14] else ''
        d9 = str(r[15]).strip() if r[15] else ''
        va = 1 if (r[16] and str(r[16]).strip() not in ['', 'None', '0']) else 0

        if not capture_time and len(r) > 22 and r[22]:
            capture_time = str(r[22]).strip()

        dates = [d for d in [d1, d9] if d and d != 'None']
        first_d = min(dates) if dates else ''

        records.append({
            'c': ceref,
            'en': name_en,
            'zh': name_zh,
            'u': url,
            'l': lic_types,
            'd1': d1,
            'd9': d9,
            'df': first_d,
            'bk': is_bank,
            'na': no_asset,
            'va': va,
            'act': activities
        })

    filename = os.path.basename(excel_path)
    # 解析时间
    ts_match = re.search(r'(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})', filename)
    if ts_match:
        y, m, d, hh, mm, _ = ts_match.groups()
        fmt_time = f"{y}-{m}-{d} {hh}:{mm}"
    else:
        fmt_time = capture_time or "2026-11-02 10:36"

    meta = {
        'filename': filename,
        'total': len(records),
        'lastUpdate': fmt_time
    }

    print(f"解析完成: 共 {len(records)} 家公司，基准时间: {fmt_time}")

    js_content = (
        f"window.SFC_DATA_META = {json.dumps(meta, ensure_ascii=False, separators=(',', ':'))};\n"
        f"window.SFC_DEFAULT_DATA = {json.dumps(records, ensure_ascii=False, separators=(',', ':'))};\n"
    )

    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        f.write(js_content)

    print(f"成功更新 {OUTPUT_FILE}，文件大小: {os.path.getsize(OUTPUT_FILE)/1024:.2f} KB")

if __name__ == '__main__':
    latest_file = find_latest_excel()
    parse_excel_to_js(latest_file)
