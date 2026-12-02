import type { Configuration } from 'webpack';
import { DefinePlugin } from 'webpack';
import { merge } from 'webpack-merge';
import CopyWebpackPlugin from 'copy-webpack-plugin';
import path from 'path';

import grafanaConfig, { Env } from './.config/webpack/webpack.config';

const config = async (env: Env): Promise<Configuration> => {
  const baseConfig = await grafanaConfig(env);

  const cesiumSource = path.resolve(
    process.cwd(),
    'node_modules/cesium/Build/Cesium'
  );

  return merge(baseConfig, {
    plugins: [
      new CopyWebpackPlugin({  
        patterns: [
          ...['Workers', 'ThirdParty', 'Assets', 'Widgets'].map(
            (dir) => ({
              from: path.join(cesiumSource, dir),
              to: `cesium/${dir}`,
            })
          ),
          {
            from: path.resolve(process.cwd(), 'data/plane.glb'),
            to: 'data/plane.glb',
          },
        ],
      }),
      new DefinePlugin({
        CESIUM_BASE_URL: JSON.stringify(
          '/public/plugins/local-cesium-panel/cesium/'
        ),
      }),
    ],
  });
};

export default config;