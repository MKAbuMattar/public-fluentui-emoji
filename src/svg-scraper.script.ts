import path from 'node:path';
import fs from 'fs-extra';
import walk from 'walkdir';

(async () => {
  const SPECIAL_CHARS_PATTERN = /[`~!@#$%^&*()|+=?;:'",<>{}[\]\\/]/gi;

  const gitIconPath = path.join(process.cwd(), 'fluentui-emoji');
  const iconPath = path.join(process.cwd(), 'svg');

  // Ensure the directories exist
  const flatDir = path.join(iconPath, 'flat');
  const highContrastDir = path.join(iconPath, 'high-contrast');
  const modernDir = path.join(iconPath, 'modern');

  fs.rmSync(iconPath, {recursive: true, force: true});
  fs.ensureDirSync(flatDir);
  fs.ensureDirSync(highContrastDir);
  fs.ensureDirSync(modernDir);

  const svgIcons = (
    await walk.async(path.join(gitIconPath, 'assets'), {
      no_recurse: false,
    })
  )
    .filter((p: string) => p.endsWith('.svg'))
    .map((p: string) => {
      const name =
        p
          ?.split('/')
          ?.pop()
          ?.replaceAll('_', '-')
          ?.replace(SPECIAL_CHARS_PATTERN, '')
          ?.replace('ñ', 'n')
          ?.replace('-high-contrast', '')
          ?.replace('-high contrast', '')
          ?.replace('-flat', '')
          ?.replace('-color', '') || 'default-name'; // Provide a default value

      // Determine the target directory
      let targetDir = '';
      if (p.includes('/Flat/')) {
        targetDir = flatDir;
      } else if (p.includes('/High Contrast/')) {
        targetDir = highContrastDir;
      } else if (p.includes('/Color/')) {
        targetDir = modernDir;
      }

      return {
        name: name,
        path: p,
        targetDir: targetDir,
      };
    })
    .filter((icon) => icon.targetDir !== ''); // Filter out any icons that don't match the expected directories

  await Promise.all(
    svgIcons.map(
      async (icon: {path: string; name: string; targetDir: string}) => {
        await fs.copy(icon.path, path.join(icon.targetDir, icon.name));
      },
    ),
  );
})();
