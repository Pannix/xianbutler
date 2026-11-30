// Package version exposes build metadata injected by release builds.
package version

// 品牌文案集中在此，供服务端输出与通知正文复用，避免各处硬编码漂移。
const (
	// BrandName 是工作台的简短品牌名称。
	BrandName = "怪兽科技"
	// BrandFullName 是工作台的完整名称。
	BrandFullName = "怪兽科技 · 闲鱼工作台"
	// BrandTagline 是品牌副标题。
	BrandTagline = "自动发货与管家系统"
)
