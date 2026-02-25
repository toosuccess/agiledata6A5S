#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// 要排除的目录
const excludeDirs = [
  'node_modules', 'dist', 'target', '.git', '.trae', '.vscode', 'doc', 
  'playwright-report', 'test-results', 'tests', '.github', 'public', 'assets'
];

// 要统计的文件类型
const includeExts = [
  '.js', '.ts', '.vue', '.java', '.xml', '.properties', '.md', 
  '.json', '.css', '.cjs', '.html', '.svg'
];

// 统计结果
const stats = {
  totalFiles: 0,
  totalLines: 0,
  totalBlankLines: 0,
  totalCommentLines: 0,
  byExt: {}
};

// 读取文件并统计行数
function countLines(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!includeExts.includes(ext)) {
    return;
  }

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    let fileStats = {
      fileName: path.basename(filePath),
      lines: lines.length,
      blankLines: 0,
      commentLines: 0,
      codeLines: 0
    };

    // 统计空行和注释行
    let inBlockComment = false;
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // 空行
      if (trimmedLine === '') {
        fileStats.blankLines++;
      }
      // 注释行
      else if (ext === '.js' || ext === '.ts' || ext === '.cjs' || ext === '.vue') {
        if (inBlockComment) {
          fileStats.commentLines++;
          if (trimmedLine.includes('*/')) {
            inBlockComment = false;
          }
        } else if (trimmedLine.startsWith('//')) {
          fileStats.commentLines++;
        } else if (trimmedLine.startsWith('/*')) {
          fileStats.commentLines++;
          if (!trimmedLine.endsWith('*/')) {
            inBlockComment = true;
          }
        }
      }
      else if (ext === '.java' || ext === '.xml' || ext === '.properties') {
        if (inBlockComment) {
          fileStats.commentLines++;
          if (trimmedLine.includes('*/')) {
            inBlockComment = false;
          }
        } else if (trimmedLine.startsWith('//')) {
          fileStats.commentLines++;
        } else if (trimmedLine.startsWith('/*')) {
          fileStats.commentLines++;
          if (!trimmedLine.endsWith('*/')) {
            inBlockComment = true;
          }
        } else if (trimmedLine.startsWith('<!--')) {
          fileStats.commentLines++;
          inBlockComment = true;
        } else if (inBlockComment && trimmedLine.includes('-->')) {
          fileStats.commentLines++;
          inBlockComment = false;
        } else if (inBlockComment) {
          fileStats.commentLines++;
        }
      }
      else if (ext === '.md') {
        // Markdown文件不统计注释
      }
    }

    fileStats.codeLines = fileStats.lines - fileStats.blankLines - fileStats.commentLines;

    // 更新全局统计
    stats.totalFiles++;
    stats.totalLines += fileStats.lines;
    stats.totalBlankLines += fileStats.blankLines;
    stats.totalCommentLines += fileStats.commentLines;

    // 更新按文件类型统计
    if (!stats.byExt[ext]) {
      stats.byExt[ext] = {
        files: 0,
        lines: 0,
        blankLines: 0,
        commentLines: 0,
        codeLines: 0
      };
    }
    stats.byExt[ext].files++;
    stats.byExt[ext].lines += fileStats.lines;
    stats.byExt[ext].blankLines += fileStats.blankLines;
    stats.byExt[ext].commentLines += fileStats.commentLines;
    stats.byExt[ext].codeLines += fileStats.codeLines;

  } catch (error) {
    console.error(`Error reading file ${filePath}: ${error.message}`);
  }
}

// 递归遍历目录
function traverseDir(dirPath) {
  const files = fs.readdirSync(dirPath);
  
  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // 排除指定目录
      if (!excludeDirs.includes(file)) {
        traverseDir(filePath);
      }
    } else {
      countLines(filePath);
    }
  }
}

// 开始统计
console.log('开始统计代码量...');
const startDir = process.argv[2] || '.';
traverseDir(startDir);

// 计算代码行数
const totalCodeLines = stats.totalLines - stats.totalBlankLines - stats.totalCommentLines;

// 打印统计结果
console.log('\n代码统计结果：');
console.log('=' .repeat(60));
console.log(`总文件数：${stats.totalFiles}`);
console.log(`总行数：${stats.totalLines}`);
console.log(`空行数：${stats.totalBlankLines}`);
console.log(`注释行数：${stats.totalCommentLines}`);
console.log(`代码行数：${totalCodeLines}`);
console.log('=' .repeat(60));
console.log('\n按文件类型统计：');
console.log('-' . repeat(60));
console.log(`${'文件类型'.padEnd(15)} ${'文件数'.padEnd(8)} ${'总行数'.padEnd(10)} ${'空行数'.padEnd(10)} ${'注释行数'.padEnd(12)} ${'代码行数'.padEnd(10)}`);
console.log('-' . repeat(60));

Object.entries(stats.byExt).sort((a, b) => b[1].codeLines - a[1].codeLines).forEach(([ext, data]) => {
  console.log(`${ext.padEnd(15)} ${data.files.toString().padEnd(8)} ${data.lines.toString().padEnd(10)} ${data.blankLines.toString().padEnd(10)} ${data.commentLines.toString().padEnd(12)} ${data.codeLines.toString().padEnd(10)}`);
});

console.log('-' . repeat(60));
console.log('\n统计完成！');
