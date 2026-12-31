import { Tabs as AntdTabs } from "antd";
import type { TabsProps } from "antd";

const tabsClassName =
  "w-full [&_.ant-tabs-nav]:!mb-0 [&_.ant-tabs-nav-list]:w-full [&_.ant-tabs-tab]:flex-1 [&_.ant-tabs-tab]:justify-center";

function Tabs({ className, ...props }: TabsProps) {
  return (
    <AntdTabs
      {...props}
      className={className ? `${tabsClassName} ${className}` : tabsClassName}
      tabBarGutter={0}
    />
  );
}

export default Tabs;
