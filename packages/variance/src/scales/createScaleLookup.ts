import get from 'lodash/get.js';
import isArray from 'lodash/isArray.js';
import isObject from 'lodash/isObject.js';
import isString from 'lodash/isString.js';

import type { Prop } from '../types/config';
import type { ThemeProps } from '../types/props';

type GetScaleValue = (
  val: string | number,
  props: ThemeProps
) => string | number | undefined;

export const createScaleLookup = (scale: Prop['scale']): GetScaleValue => {
  if (isString(scale)) {
    return (val, props) => get(props, ['theme', scale, val]);
  }
  if (isArray(scale)) {
    return (val) => val;
  }
  if (isObject(scale)) {
    return (val) => get(scale, val);
  }

  return () => undefined;
};
