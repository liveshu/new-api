/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

import { SettingsCard } from '../components/settings-card'
// BEGIN: 复用现有业务开关，关闭仍保存 0，不增加后端配置。
import { SettingsSwitchField } from '../components/settings-form-layout'
// END: 耗时限制开关依赖。
import { safeNumberFieldProps } from '../utils/numeric-field'
// BEGIN: 复用固定分组业务编辑器。
import { GroupRetryEditor } from './group-retry-editor'
import type { RoutingPolicyFormValues } from './routing-form'
// END: 固定分组编辑器导入。

export function RetrySection() {
  const { t } = useTranslation()
  const form = useFormContext<RoutingPolicyFormValues>()
  return (
    <SettingsCard title={t('Retry budget')} className='shadow-none'>
      <div className='space-y-4'>
        <FormField
          control={form.control}
          name='RetryPreferUntriedEnabled'
          render={({ field }) => (
            <SettingsSwitchField
              controlId='retry-prefer-untried'
              label={t('Prefer untried channels on retry')}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <FormField
          control={form.control}
          name='RetryTimes'
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('Maximum retries')}</FormLabel>
              <FormControl>
                <Input
                  type='number'
                  min={0}
                  max={99}
                  step={1}
                  {...safeNumberFieldProps(field)}
                />
              </FormControl>
              <FormDescription>
                {t('Excludes the first attempt. Counted per group.')}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* BEGIN: 复用原数字表单，失败耗时是全局限制而非固定组覆盖。 */}
        <FormField
          control={form.control}
          name='RetryMaxFailureDurationSeconds'
          render={({ field }) => (
            <FormItem>
              {/* BEGIN: 开关单独控制启停；首次开启预填 60 秒。 */}
              <SettingsSwitchField
                controlId='retry-failure-duration-enabled'
                label={t('Enable retry failure duration limit')}
                checked={field.value !== 0}
                onCheckedChange={(enabled) => field.onChange(enabled ? 60 : 0)}
              />
              {/* END: 兼容原 0 表示关闭的后端约定。 */}
              <FormLabel>
                {t('Retry failure duration limit (seconds)')}
              </FormLabel>
              <FormControl>
                <Input
                  type='number'
                  min={0}
                  max={3600}
                  step={1}
                  // BEGIN: 输入框约占一行的 10%，窄屏仍保留可操作宽度。
                  className='w-[10%] max-w-full min-w-24'
                  // END: 耗时数字框宽度。
                  {...safeNumberFieldProps(field)}
                  // BEGIN: 允许空输入草稿，校验阻止空值保存；关闭时禁用输入。
                  disabled={field.value === 0}
                  onChange={(event) => {
                    if (event.target.value === '') {
                      field.onChange('')
                      return
                    }
                    if (Number.isFinite(event.target.valueAsNumber)) {
                      field.onChange(event.target.valueAsNumber)
                    }
                  }}
                  // END: 不将清空动作吞掉，也不把空值当成关闭。
                />
              </FormControl>
              <FormDescription>
                {t(
                  'Stop further retries when a failed attempt takes at least this long. Set to 0 to disable. Does not interrupt an active attempt. Applies to fixed groups and Auto.'
                )}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* END: 失败耗时阈值输入。 */}
        {/* BEGIN: 固定分组独立次数，复用同一表单保存与错误处理。 */}
        <FormField
          control={form.control}
          name='GroupRetryTimes'
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('Fixed group retries')}</FormLabel>
              <FormDescription>
                {t(
                  'Remove an override to inherit the global default. Auto always uses the global retry rules.'
                )}
              </FormDescription>
              <GroupRetryEditor value={field.value} onChange={field.onChange} />
              <FormMessage />
            </FormItem>
          )}
        />
        {/* END: 固定分组重试表单。 */}
        <FormField
          control={form.control}
          name='AutomaticRetryStatusCodes'
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('Auto-retry status codes')}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder={t('e.g. 401, 403, 429, 500-599')}
                />
              </FormControl>
              <FormDescription>
                {t('2xx, 504 and 524 are always excluded.')}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </SettingsCard>
  )
}
