import React from "react";
import {FormItemProps} from "@/types/item";
import {FormField} from "@/types";
import {FormContextScope} from "@/context";

export class FormItemFactory {

    private readonly cache: Map<string, React.ComponentType<FormItemProps>>;

    private constructor() {
        this.cache = new Map();
    }

    private static readonly instance = new FormItemFactory();

    public static getInstance() {
        return this.instance;
    }

    public register(type: string, componentType: React.ComponentType<FormItemProps>) {
        this.cache.set(type, componentType);
    }


    public getItem(type: string) {
        return this.cache.get(type);
    }


    public render(formCode: string,
                  formField: FormField,
                  layout: 'horizontal' | 'vertical',
                  readOnly: boolean,
                  context: FormContextScope) {

        const formItemProps: FormItemProps = {
            ...formField,
            // 字段级只读（如审批节点配置的字段权限）优先于预览模式只读
            readOnly: formField.readOnly || readOnly,
            name: formField.code,
            label: formField.name
        };

        const FormItem = FormItemFactory.getInstance().getItem(formField.type);

        const eventContext = context.getEventContext();

        const instance = context.getFormInstance();

        const fieldKey = {
            formCode,
            fieldCode: formField.code,
        }

        const handlerOnChange = (value: any, option: any) => {
            formItemProps.onChange?.(value);
            eventContext.handlerOnChange(instance, fieldKey, value, option);
        }

        const handlerOnBlur = (value: any) => {
            formItemProps.onBlur?.(value);
            eventContext.handlerOnBlur(instance, fieldKey, value);
        }

        if (FormItem) {
            const rules = context.getValidate().getValidatorRules(fieldKey);
            return (
                <FormItem
                    {...formItemProps}
                    rules={rules}
                    onChange={handlerOnChange}
                    onBlur={handlerOnBlur}
                    layout={layout}
                />
            )
        }
    }

}