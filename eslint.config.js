import js from '@eslint/js'
import globals from 'globals'
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
    { ignores: ['dist', 'node_modules', 'build', '*.config.js'] },
    {
        extends: [
            js.configs.recommended,
            ...tseslint.configs.recommendedTypeChecked,
            ...tseslint.configs.stylisticTypeChecked,
        ],
        files: ['**/*.{ts,tsx}'],
        languageOptions: {
            ecmaVersion: 2020,
            globals: globals.browser,
            parserOptions: {
                projectService: true,
                project: ['./tsconfig.json', './tsconfig.node.json'],
                tsconfigRootDir: import.meta.dirname,
                ecmaFeatures: {
                    jsx: true,
                },
            },
        },
        plugins: {
            'react-x': reactX,
            'react-dom': reactDom,
            'react-refresh': reactRefresh,
        },
        rules: {
            ...reactX.configs.recommended.rules,
            ...reactDom.configs.recommended.rules,
            'react-refresh/only-export-components': [
                'warn',
                { allowConstantExport: true },
            ],

            // Keep helpful warnings, but relax strictness for incremental migration.
            '@typescript-eslint/no-unused-vars': [
                'warn',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
            ],
            '@typescript-eslint/consistent-type-imports': [
                'warn',
                { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
            ],
            '@typescript-eslint/no-misused-promises': [
                'error',
                { checksVoidReturn: { attributes: false } },
            ],

            // Relaxations to reduce noise and allow gradual typing improvements:
            // '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-unsafe-assignment': 'off',
            // '@typescript-eslint/no-unsafe-member-access': 'off',
            // '@typescript-eslint/no-unsafe-call': 'off',
            // '@typescript-eslint/no-unsafe-return': 'off',
            // '@typescript-eslint/no-floating-promises': 'off',
            // '@typescript-eslint/no-empty-function': 'off',
            // '@typescript-eslint/require-await': 'off',
            // '@typescript-eslint/no-empty-object-type': 'off',
            // '@typescript-eslint/no-unused-expressions': 'off',
            //
            // // DOM / react warnings that are noisy for this codebase
            // 'react-dom/no-missing-button-type': 'off',
            //
            // // Keep array-index-key as a warning but not an error
            // 'react-x/no-array-index-key': 'warn',
        },
    },
)