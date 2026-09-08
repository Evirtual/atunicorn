import React, { useEffect } from 'react'
import { Actheme, LIGHT_COLORS } from '../../theme'
import Elems from '../../elems'
import Actstore from 'pack/store/actstore'

const Info = Actheme.create({

  Touch: ['TouchableOpacity', 'jc,ai:c pv:s3 bg:salmon z:1 pl:s5 pr:s15 ps:fixed b,r:0 m:s5 br:s5 xw:s95', {
    update: 'bg:skyblue',
    success: 'bg:lightgreen',
    error: 'bg:salmon' }],
  Text: ['Text', 'c:black fb:500 fs:s4'],
  Close: ['View', 'ps:ab t,r:s1.25 z:3 ai,jc:c'],

  Comp: (props) => {

    const {message = 'Something went wrong'} = props
    
    const { store } = Actstore({}, ['error', 'success', 'user', 'ready'])
    const { error, success, user, ready } = store.get('error', 'success', 'user', 'ready')

    useEffect(() => {
      success && store.set({ error: null })

      const removeNotification = setTimeout(() => {
        store.set({ success: null })
      }, 2500)

      return () => clearTimeout(removeNotification)
    }, [success])

    useEffect(() => {
      error && store.set({ success: null })
    }, [error])

    return <>
      {!ready && <Loader.Comp />}
      {user && !user.approved && <Info.Touch update>
        <Info.Text>Account is pending for approval.</Info.Text>
      </Info.Touch>}
      {(error || (success && success?.type !== 'register')) && 
        <Info.Touch 
          success={success}
          onPress={() => store.set({ error: null, success: null })}>
          <Info.Close>
            <Elems.Button 
              option
              close
              icon="times"
              onPress={() => store.set({ error: null, success: null })} />
          </Info.Close>
          <Info.Text>{error?.message || success?.message || message}</Info.Text>
        </Info.Touch>}
      {props.children}
    </>
  }

})

export default Info.Comp

const Loader = Actheme.create({

  Wrap: ['View', 'ai,jc:c ps:fixed l,r,t,b:0 z:999 p:s5'],
  Image: ['Image', 'w,h:s50'],

  Comp: () => {
    return (
      // The loading GIF has a white background baked into the asset, so the
      // overlay stays light in both modes rather than framing it in a box.
      <Loader.Wrap style={{ backgroundColor: LIGHT_COLORS.white }}>
        <Loader.Image source={'/static/unilogo.gif'} />
      </Loader.Wrap>
    )
  }

})