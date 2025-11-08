# Ant Design - InitialState Integration Guide

## 🔗 Connected State Properties

Your Ant Design theme now automatically syncs with these `InitialState` properties:

### ✅ Currently Integrated

| State Property    | Ant Design Usage                    | Example Value                                  | Effect                                 |
| ----------------- | ----------------------------------- | ---------------------------------------------- | -------------------------------------- |
| `colorPrimaryRgb` | `colorPrimary` token                | `"4, 118, 141"`                                | Primary color for buttons, links, etc. |
| `dataThemeMode`   | `algorithm` (dark/light)            | `"light"` or `"dark"`                          | Switches entire theme algorithm        |
| `dir`             | `direction` prop                    | `"ltr"` or `"rtl"`                             | Text direction (RTL support)           |
| `bodyBg`          | `colorBgContainer`                  | RGB string                                     | Background color for cards, modals     |
| `inputBorder`     | `colorBorder`                       | Color string                                   | Border color for inputs, selects       |
| `formControlBg`   | Input/Select `colorBgContainer`     | Color string                                   | Background for form controls           |
| `dataPageStyle`   | `borderRadius` & `boxShadow`        | `"regular"`, `"classic"`, `"modern"`, `"flat"` | Visual style and roundness             |
| `dataWidth`       | `screenXXL`, `screenXL`, `screenLG` | `"fullwidth"`, `"boxed"`, `"default"`          | Layout container width                 |

### 📊 How Each Property Maps

#### 1. **colorPrimaryRgb** → Primary Brand Color

```typescript
// Your state
colorPrimaryRgb: "4, 118, 141"

// Converts to
colorPrimary: "#04768d"

// Affects
- Button (type="primary")
- Links and hypertext
- Active tabs
- Selected menu items
- Primary badges
- Progress bars
- Switches (on state)
```

#### 2. **dataThemeMode** → Theme Algorithm

```typescript
// Your state
dataThemeMode: "dark"

// Triggers
algorithm: theme.darkAlgorithm

// Affects
- All component backgrounds
- Text colors (auto-inverted)
- Border colors (adjusted for dark)
- Shadow intensities
- Hover states
```

#### 3. **dir** → Text Direction

```typescript
// Your state
dir: "rtl"

// Applies
<ConfigProvider direction="rtl">

// Affects
- Text alignment
- Icon positions
- Dropdown menus
- Modal placements
- Table layouts
- Form label positions
```

#### 4. **bodyBg** → Container Backgrounds

```typescript
// Your state
bodyBg: "255, 255, 255" // or RGB values

// Converts to
colorBgContainer: "rgb(255, 255, 255)"

// Affects
- Card backgrounds
- Modal content area
- Message notifications
- Input backgrounds (if formControlBg not set)
```

#### 5. **inputBorder** → Border Colors

```typescript
// Your state
inputBorder: "#e0e0e0"

// Applies to
colorBorder: "#e0e0e0"

// Affects
- Input borders
- Select borders
- Card borders
- Divider colors
- Table cell borders
```

#### 6. **formControlBg** → Form Element Backgrounds

```typescript
// Your state
formControlBg: "#f5f5f5"

// Applies to
Input.colorBgContainer: "#f5f5f5"
Select.colorBgContainer: "#f5f5f5"

// Affects
- Input backgrounds
- Select backgrounds
- InputNumber backgrounds
- TextArea backgrounds
```

## 🎨 Example State Changes

### Scenario 1: User Selects Purple Color

```typescript
setState({
  colorPrimaryRgb: '42, 16, 164',
})

// Result:
// ✅ All primary buttons turn purple
// ✅ Active tabs are purple
// ✅ Selected menu items are purple
// ✅ Progress bars are purple
```

### Scenario 2: User Enables Dark Mode

```typescript
setState({
  dataThemeMode: 'dark',
})

// Result:
// ✅ All backgrounds darken
// ✅ Text becomes light colored
// ✅ Borders become lighter/subtle
// ✅ Shadows adjust for dark theme
// ✅ Component hover states adapt
```

### Scenario 3: User Switches to RTL

```typescript
setState({
  dir: 'rtl',
})

// Result:
// ✅ Text aligns right
// ✅ Icons flip to right side
// ✅ Dropdowns open from right
// ✅ Modals position correctly
```

### Scenario 4: Custom Background Color

```typescript
setState({
  bodyBg: '240, 247, 255', // Light blue
})

// Result:
// ✅ Cards have light blue background
// ✅ Modals have light blue content area
// ✅ Form inputs inherit the color
```

## 🔧 Adding More State Properties

Want to integrate more properties? Here's how:

### Example: Add dataPageStyle support

1. **Update the state subscription** in `antdThemeConfig.tsx`:

```tsx
const [pageStyle, setPageStyle] = useState<string>('regular')

useEffect(() => {
  const subscription = data$.subscribe(state => {
    // ... existing code
    setPageStyle(state.dataPageStyle)
  })
}, [])
```

2. **Use it in the theme config**:

```tsx
token: {
  borderRadius: pageStyle === 'flat' ? 0 : 6,
  boxShadow: pageStyle === 'flat'
    ? 'none'
    : '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
}
```

### Example: Add dataWidth support

```tsx
const [layoutWidth, setLayoutWidth] = useState<string>('fullwidth')

// Use it for container sizing
<ConfigProvider
  theme={{
    token: {
      screenLG: layoutWidth === 'boxed' ? 1200 : undefined,
      screenXL: layoutWidth === 'boxed' ? 1400 : undefined,
    }
  }}
>
```

## 🎯 Best Practices

### ✅ Do's

- Use RGB format for colors in state (we auto-convert)
- Keep state values simple and serializable
- Use conditional fallbacks for optional properties
- Test color contrast in both light/dark modes

### ❌ Don'ts

- Don't use Hex colors in state (use RGB for consistency)
- Don't override Ant Design's semantic colors (success, error, warning)
- Don't hardcode colors - always use state values
- Don't forget to handle undefined/empty values

## 🧪 Testing Integration

### Manual Testing Checklist

1. **Color Changes**
   - [ ] Open switcher
   - [ ] Click each color option
   - [ ] Verify Ant components update

2. **Theme Mode**
   - [ ] Toggle light/dark mode
   - [ ] Check all component contrast
   - [ ] Verify shadows adjust properly

3. **RTL Support**
   - [ ] Switch to RTL
   - [ ] Check icon positions
   - [ ] Verify dropdown alignment

4. **Custom Backgrounds**
   - [ ] Set custom bodyBg
   - [ ] Verify cards update
   - [ ] Check modal backgrounds

### Automated Testing (Future)

```typescript
// Example test
describe('AntdThemeConfig', () => {
  it('should update primary color when state changes', () => {
    setState({ colorPrimaryRgb: '125, 0, 189' })

    const button = screen.getByRole('button')
    expect(button).toHaveStyle({ backgroundColor: '#7d00bd' })
  })
})
```

## 📚 Additional Resources

- [Ant Design Theme Documentation](https://ant.design/docs/react/customize-theme)
- [ConfigProvider API](https://ant.design/components/config-provider)
- [Design Tokens](https://ant.design/docs/react/customize-theme#seedtoken)
- [Component Tokens](https://ant.design/docs/react/customize-theme#component-token)

## 🚀 Future Enhancements

Potential state properties to integrate:

- `dataWidth` → Container max-width
- `dataPageStyle` → Border radius (flat vs rounded)
- `lightRgb` → Secondary/light color tones
- `gray` → Neutral color palette
- Custom font settings
- Custom spacing scale
- Animation preferences

---

**Last Updated**: November 6, 2025
**Version**: 1.0.0
